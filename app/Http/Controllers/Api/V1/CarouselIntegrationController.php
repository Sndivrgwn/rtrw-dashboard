<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\IgPostFormat;
use App\Enums\IgPostPillar;
use App\Enums\IgPostStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\StoreIntegrationIgPostMediaRequest;
use App\Http\Requests\Api\StoreIntegrationIgPostRequest;
use App\Http\Resources\IgPostIntegrationResource;
use App\Models\IgPost;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class CarouselIntegrationController extends Controller
{
    /**
     * List non-published IG posts so Carousel Maker can attach slides to an existing post.
     */
    public function index(): AnonymousResourceCollection
    {
        $posts = IgPost::query()
            ->withCount('media')
            ->where('status', '!=', IgPostStatus::Published)
            ->orderByRaw('CASE WHEN scheduled_at IS NULL THEN 1 ELSE 0 END')
            ->orderBy('scheduled_at')
            ->latest('id')
            ->limit(50)
            ->get();

        return IgPostIntegrationResource::collection($posts);
    }

    /**
     * Create a new IG post along with exported carousel slides.
     */
    public function store(StoreIntegrationIgPostRequest $request): JsonResponse
    {
        $validated = $request->validated();
        /** @var list<UploadedFile> $slides */
        $slides = $request->file('slides', []);

        $defaultCreatorId = User::query()
            ->where('role', UserRole::Admin)
            ->value('id') ?? User::query()->value('id');

        abort_if($defaultCreatorId === null, 422, 'No internal studio user exists to own the created post.');

        /** @var IgPost $post */
        $post = DB::transaction(function () use ($validated, $slides, $defaultCreatorId): IgPost {
            $post = IgPost::query()->create([
                'title' => $validated['title'],
                'caption' => $validated['caption'] ?? null,
                'hashtags' => $validated['hashtags'] ?? null,
                'format' => $validated['format'] ?? IgPostFormat::Carousel->value,
                'pillar' => $validated['pillar'] ?? IgPostPillar::Education->value,
                'status' => $validated['status'] ?? IgPostStatus::Draft->value,
                'scheduled_at' => $validated['scheduled_at'] ?? null,
                'created_by' => $defaultCreatorId,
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

            return $post;
        });

        $post->load('media');

        return (new IgPostIntegrationResource($post))
            ->additional(['message' => 'IG post and carousel slides created successfully.'])
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Attach (or replace) carousel slides on an existing IG post.
     */
    public function storeMedia(StoreIntegrationIgPostMediaRequest $request, IgPost $igPost): JsonResponse
    {
        /** @var list<UploadedFile> $slides */
        $slides = $request->file('slides', []);
        $replace = $request->boolean('replace');

        $disk = (string) config('filesystems.media_disk', 'public');

        DB::transaction(function () use ($igPost, $slides, $replace, $disk): void {
            if ($replace) {
                $existing = $igPost->media()->get();
                foreach ($existing as $media) {
                    Storage::disk($disk)->delete($media->file_path);
                }
                $igPost->media()->delete();
                $nextOrder = 0;
            } else {
                $nextOrder = ((int) $igPost->media()->max('sort_order')) + ($igPost->media()->exists() ? 1 : 0);
            }

            foreach ($slides as $slide) {
                $storedPath = $slide->store("ig-posts/{$igPost->id}", $disk);

                if ($storedPath !== false) {
                    $igPost->media()->create([
                        'file_path' => $storedPath,
                        'file_name' => $slide->getClientOriginalName(),
                        'sort_order' => $nextOrder++,
                    ]);
                }
            }
        });

        $igPost->load('media');

        return (new IgPostIntegrationResource($igPost))
            ->additional(['message' => 'Carousel slides uploaded successfully.'])
            ->response()
            ->setStatusCode(200);
    }
}
