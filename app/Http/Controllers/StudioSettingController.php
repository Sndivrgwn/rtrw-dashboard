<?php

namespace App\Http\Controllers;

use App\Http\Requests\StudioSetting\UpdateBrandingRequest;
use App\Http\Requests\StudioSetting\UpdateStudioSettingRequest;
use App\Models\StudioSetting;
use App\Services\StudioWebhookNotifier;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;

class StudioSettingController extends Controller
{
    public function update(UpdateStudioSettingRequest $request): RedirectResponse
    {
        $settings = StudioSetting::current();
        $settings->update($request->validated());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Pengaturan webhook notifikasi disimpan.',
        ]);

        return back();
    }

    public function testWebhook(Request $request, StudioWebhookNotifier $notifier): RedirectResponse
    {
        abort_unless($request->user()?->isAdmin() ?? false, 403);

        $settings = StudioSetting::current();

        if (! $settings->discord_webhook_url && ! $settings->whatsapp_webhook_url) {
            Inertia::flash('toast', [
                'type' => 'warning',
                'message' => 'Masukkan minimal satu URL webhook (Discord atau WhatsApp) terlebih dahulu.',
            ]);

            return back();
        }

        $results = $notifier->sendTestNotification($settings);
        $anySuccess = $results['discord'] === true || $results['whatsapp'] === true;

        Inertia::flash('toast', [
            'type' => $anySuccess ? 'success' : 'error',
            'message' => $anySuccess
                ? 'Notifikasi uji coba berhasil dikirim ke webhook.'
                : 'Gagal mengirim notifikasi uji coba. Periksa kembali URL webhook Anda.',
        ]);

        return back();
    }

    public function rotateIntegrationToken(Request $request): RedirectResponse
    {
        abort_unless($request->user()?->isAdmin() ?? false, 403);

        $settings = StudioSetting::current();
        $settings->update([
            'integration_api_token' => 'rtrw_'.Str::random(40),
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Integration API token baru berhasil dibuat.',
        ]);

        return back();
    }

    public function updateBranding(UpdateBrandingRequest $request): RedirectResponse
    {
        $settings = StudioSetting::current();
        $disk = (string) config('filesystems.media_disk', 'public');
        $updates = [];

        if ($request->boolean('reset_logo')) {
            $this->deleteStoredAsset($settings->logo_path, $disk);
            $updates['logo_path'] = null;
        }

        $logoFile = $request->file('logo');
        if ($logoFile instanceof UploadedFile) {
            $this->deleteStoredAsset($settings->logo_path, $disk);
            $stored = $logoFile->store('branding', $disk);
            if ($stored !== false) {
                $updates['logo_path'] = Storage::disk($disk)->url($stored);
            }
        }

        if ($request->boolean('reset_favicon')) {
            $this->deleteStoredAsset($settings->favicon_path, $disk);
            $updates['favicon_path'] = null;
        }

        $faviconFile = $request->file('favicon');
        if ($faviconFile instanceof UploadedFile) {
            $this->deleteStoredAsset($settings->favicon_path, $disk);
            $stored = $faviconFile->store('branding', $disk);
            if ($stored !== false) {
                $updates['favicon_path'] = Storage::disk($disk)->url($stored);
            }
        }

        if ($updates !== []) {
            $settings->update($updates);
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Logo & favicon studio berhasil diperbarui.',
        ]);

        return back();
    }

    private function deleteStoredAsset(?string $assetUrl, string $disk): void
    {
        if (! $assetUrl) {
            return;
        }

        $prefix = Storage::disk($disk)->url('');
        if (str_starts_with($assetUrl, $prefix)) {
            $relative = ltrim(substr($assetUrl, strlen($prefix)), '/');
            Storage::disk($disk)->delete($relative);
        }
    }
}
