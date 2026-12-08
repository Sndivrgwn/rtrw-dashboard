<?php

namespace App\Http\Controllers;

use App\Http\Requests\StudioSetting\UpdateStudioSettingRequest;
use App\Models\StudioSetting;
use App\Services\StudioWebhookNotifier;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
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
}
