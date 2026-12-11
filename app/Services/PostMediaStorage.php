<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class PostMediaStorage
{
    public function store(UploadedFile $file, string $directory = 'posts'): string
    {
        $disk = (string) config('filesystems.media_disk', 'public');
        $isVercelReadOnly = (bool) (getenv('VERCEL') ?: ($_ENV['VERCEL'] ?? false));

        if ($disk === 'public' && ($isVercelReadOnly || ! is_writable(storage_path('app/public')))) {
            return $this->toDataUri($file);
        }

        try {
            $stored = $file->store($directory, $disk);

            if ($stored !== false) {
                return Storage::disk($disk)->url($stored);
            }
        } catch (\Throwable) {
            // Fall back to database-stored Data URI on read-only serverless filesystems.
        }

        return $this->toDataUri($file);
    }

    public function delete(?string $assetUrl): void
    {
        if (! $assetUrl || str_starts_with($assetUrl, 'data:')) {
            return;
        }

        $disk = (string) config('filesystems.media_disk', 'public');
        $prefix = Storage::disk($disk)->url('');

        if (str_starts_with($assetUrl, $prefix)) {
            $relative = ltrim(substr($assetUrl, strlen($prefix)), '/');

            try {
                Storage::disk($disk)->delete($relative);
            } catch (\Throwable) {
                // Ignore deletion failure on read-only filesystems.
            }
        }
    }

    private function toDataUri(UploadedFile $file): string
    {
        $mime = $file->getMimeType() ?: 'image/png';
        $contents = file_get_contents($file->getRealPath());

        return 'data:'.$mime.';base64,'.base64_encode($contents === false ? '' : $contents);
    }
}
