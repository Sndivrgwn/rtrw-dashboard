<?php

namespace App\Http\Controllers;

use App\Http\Requests\IgPost\ReorderIgPostMediaRequest;
use App\Http\Requests\IgPost\StoreIgPostMediaRequest;
use App\Models\IgPost;
use App\Models\IgPostMedia;
use App\Services\ZipArchiveBuilder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Response;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;

class IgPostMediaController extends Controller
{
    public function store(StoreIgPostMediaRequest $request, IgPost $igPost): RedirectResponse
    {
        /** @var list<UploadedFile> $slides */
        $slides = $request->file('slides', []);
        $nextOrder = ((int) $igPost->media()->max('sort_order')) + ($igPost->media()->exists() ? 1 : 0);

        $disk = (string) config('filesystems.media_disk', 'public');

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

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Slide carousel berhasil diunggah.',
        ]);

        return back();
    }

    public function reorder(ReorderIgPostMediaRequest $request, IgPost $igPost): RedirectResponse
    {
        /** @var list<int> $mediaIds */
        $mediaIds = $request->validated('media_ids');

        DB::transaction(function () use ($igPost, $mediaIds): void {
            foreach ($mediaIds as $index => $mediaId) {
                $igPost->media()
                    ->whereKey($mediaId)
                    ->update(['sort_order' => $index]);
            }
        });

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Urutan slide berhasil disimpan.',
        ]);

        return back();
    }

    public function destroy(IgPost $igPost, IgPostMedia $media): RedirectResponse
    {
        abort_unless($media->ig_post_id === $igPost->id, 404);

        $disk = (string) config('filesystems.media_disk', 'public');
        Storage::disk($disk)->delete($media->file_path);
        $media->delete();

        $remaining = $igPost->media()->get();
        foreach ($remaining as $index => $item) {
            $item->update(['sort_order' => $index]);
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Slide berhasil dihapus.',
        ]);

        return back();
    }

    public function downloadZip(IgPost $igPost, ZipArchiveBuilder $zipBuilder): Response
    {
        $mediaItems = $igPost->media()->get();

        abort_if($mediaItems->isEmpty(), 404, 'Tidak ada aset untuk diunduh.');

        $entries = [];

        $disk = (string) config('filesystems.media_disk', 'public');

        foreach ($mediaItems as $index => $item) {
            if (! Storage::disk($disk)->exists($item->file_path)) {
                continue;
            }

            $contents = Storage::disk($disk)->get($item->file_path);

            if ($contents === null) {
                continue;
            }

            $prefix = str_pad((string) ($index + 1), 2, '0', STR_PAD_LEFT);
            $safeName = preg_replace('/[^A-Za-z0-9._-]/', '-', $item->file_name) ?: 'slide.png';

            $entries[] = [
                'name' => "{$prefix}-{$safeName}",
                'contents' => $contents,
            ];
        }

        abort_if($entries === [], 404, 'File aset tidak ditemukan di storage.');

        $binaryZip = $zipBuilder->build($entries);
        $slug = Str::slug($igPost->title) ?: "ig-post-{$igPost->id}";
        $downloadName = "{$slug}-carousel.zip";

        return response($binaryZip, 200, [
            'Content-Type' => 'application/zip',
            'Content-Disposition' => 'attachment; filename="'.$downloadName.'"',
            'Content-Length' => (string) strlen($binaryZip),
        ]);
    }
}
