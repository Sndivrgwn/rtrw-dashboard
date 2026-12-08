<?php

namespace App\Http\Controllers;

use App\Enums\IgPostStatus;
use App\Http\Requests\IgPost\StoreIgPostRequest;
use App\Http\Requests\IgPost\UpdateIgPostRequest;
use App\Http\Requests\IgPost\UpdateIgPostStatusRequest;
use App\Models\IgPost;
use App\Models\StudioSetting;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class IgPostController extends Controller
{
    public function index(Request $request): Response
    {
        $pillar = $request->string('pillar')->toString();
        $status = $request->string('status')->toString();
        $format = $request->string('format')->toString();
        $search = $request->string('search')->trim()->toString();

        $posts = IgPost::query()
            ->with([
                'copywriter:id,name,email,role,division,avatar_path',
                'designer:id,name,email,role,division,avatar_path',
                'creator:id,name,email,role,division,avatar_path',
                'media',
            ])
            ->when($pillar !== '' && $pillar !== 'all', fn ($query) => $query->where('pillar', $pillar))
            ->when($status !== '' && $status !== 'all', fn ($query) => $query->where('status', $status))
            ->when($format !== '' && $format !== 'all', fn ($query) => $query->where('format', $format))
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($subQuery) use ($search): void {
                    $subQuery->where('title', 'like', "%{$search}%")
                        ->orWhere('caption', 'like', "%{$search}%")
                        ->orWhere('hashtags', 'like', "%{$search}%");
                });
            })
            ->orderByRaw('CASE WHEN scheduled_at IS NULL THEN 1 ELSE 0 END')
            ->orderBy('scheduled_at')
            ->latest('id')
            ->get();

        return Inertia::render('ig-scheduler/index', [
            'posts' => $posts,
            'teamMembers' => fn () => User::query()
                ->select(['id', 'name', 'email', 'role', 'division', 'avatar_path'])
                ->orderBy('name')
                ->get(),
            'carouselMakerUrl' => fn () => StudioSetting::current()->carousel_maker_url,
            'filters' => [
                'pillar' => $pillar !== '' ? $pillar : 'all',
                'status' => $status !== '' ? $status : 'all',
                'format' => $format !== '' ? $format : 'all',
                'search' => $search,
            ],
        ]);
    }

    public function store(StoreIgPostRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        unset($validated['slides']);

        /** @var list<UploadedFile> $slides */
        $slides = $request->file('slides', []);

        DB::transaction(function () use ($request, $validated, $slides): void {
            $post = IgPost::query()->create([
                ...$validated,
                'published_at' => $validated['status'] === IgPostStatus::Published->value ? now() : null,
                'created_by' => $request->user()?->id,
            ]);

            $disk = (string) config('filesystems.media_disk', 'public');

            foreach ($slides as $index => $slide) {
                $storedPath = $slide->store("ig-posts/{$post->id}", $disk);

                if ($storedPath !== false) {
                    $post->media()->create([
                        'file_path' => $storedPath,
                        'file_name' => $slide->getClientOriginalName(),
                        'sort_order' => $index,
                    ]);
                }
            }
        });

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Jadwal konten Instagram berhasil dibuat.',
        ]);

        return to_route('ig-scheduler.index');
    }

    public function update(UpdateIgPostRequest $request, IgPost $igPost): RedirectResponse
    {
        $validated = $request->validated();

        if ($validated['status'] === IgPostStatus::Published->value && $igPost->published_at === null) {
            $validated['published_at'] = now();
        }

        $igPost->update($validated);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Konten Instagram berhasil diperbarui.',
        ]);

        return back(fallback: route('ig-scheduler.index'));
    }

    public function updateStatus(UpdateIgPostStatusRequest $request, IgPost $igPost): RedirectResponse
    {
        $status = $request->validated('status');

        $payload = ['status' => $status];

        if ($status === IgPostStatus::Published->value && $igPost->published_at === null) {
            $payload['published_at'] = now();
        }

        $igPost->update($payload);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Status konten diperbarui.',
        ]);

        return back(fallback: route('ig-scheduler.index'));
    }

    public function destroy(IgPost $igPost): RedirectResponse
    {
        $igPost->load('media');

        $disk = (string) config('filesystems.media_disk', 'public');

        foreach ($igPost->media as $media) {
            Storage::disk($disk)->delete($media->file_path);
        }

        $igPost->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Konten Instagram dihapus.',
        ]);

        return to_route('ig-scheduler.index');
    }
}
