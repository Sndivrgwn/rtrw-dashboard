<?php

namespace App\Services;

use App\Models\IgPost;
use App\Models\StudioSetting;
use Illuminate\Support\Facades\Http;

class StudioWebhookNotifier
{
    /**
     * Send an IG post reminder to configured Discord and/or WhatsApp webhooks.
     *
     * @return array{discord: bool, whatsapp: bool}
     */
    public function sendIgPostReminder(IgPost $post, StudioSetting $settings): array
    {
        $post->loadMissing(['copywriter:id,name', 'designer:id,name', 'media:id,ig_post_id']);

        $scheduledWib = $post->scheduled_at
            ? $post->scheduled_at->copy()->timezone('Asia/Jakarta')->format('d M Y, H:i').' WIB'
            : 'Segera';

        $slideCount = $post->media->count();
        $copywriterName = $post->copywriter->name ?? 'Belum ditentukan';
        $designerName = $post->designer->name ?? 'Belum ditentukan';

        $results = [
            'discord' => false,
            'whatsapp' => false,
        ];

        if ($settings->discord_webhook_url) {
            $response = Http::timeout(10)->post($settings->discord_webhook_url, [
                'username' => 'RTRw Studio Bot',
                'content' => 'Pengingat jadwal posting Instagram (1 jam lagi)!',
                'embeds' => [
                    [
                        'title' => $post->title,
                        'color' => 2450411, // #2563EB Royal Blue
                        'fields' => [
                            ['name' => 'Jadwal Tayang', 'value' => $scheduledWib, 'inline' => true],
                            ['name' => 'Format', 'value' => $post->format->label(), 'inline' => true],
                            ['name' => 'Pilar', 'value' => $post->pillar->label(), 'inline' => true],
                            ['name' => 'PIC Copywriter', 'value' => $copywriterName, 'inline' => true],
                            ['name' => 'PIC Designer', 'value' => $designerName, 'inline' => true],
                            ['name' => 'Aset Slide', 'value' => "{$slideCount} slide siap", 'inline' => true],
                        ],
                    ],
                ],
            ]);

            $results['discord'] = $response->successful();
        }

        if ($settings->whatsapp_webhook_url) {
            $message = implode("\n", [
                '*[RTRw Studio] Pengingat Jadwal IG*',
                "Topik: {$post->title}",
                "Format: {$post->format->label()} ({$slideCount} slide)",
                "Jadwal: {$scheduledWib}",
                "PIC: {$copywriterName} / {$designerName}",
            ]);

            $response = Http::timeout(10)->post($settings->whatsapp_webhook_url, [
                'event' => 'ig_post.reminder',
                'message' => $message,
                'post' => [
                    'id' => $post->id,
                    'title' => $post->title,
                    'format' => $post->format->value,
                    'pillar' => $post->pillar->value,
                    'scheduled_at' => $post->scheduled_at?->toIso8601String(),
                    'slides_count' => $slideCount,
                ],
            ]);

            $results['whatsapp'] = $response->successful();
        }

        return $results;
    }

    /**
     * Send a test notification to verify configured webhook endpoints.
     *
     * @return array{discord: bool|null, whatsapp: bool|null}
     */
    public function sendTestNotification(StudioSetting $settings): array
    {
        $results = [
            'discord' => null,
            'whatsapp' => null,
        ];

        if ($settings->discord_webhook_url) {
            $response = Http::timeout(10)->post($settings->discord_webhook_url, [
                'username' => 'RTRw Studio Bot',
                'content' => 'Koneksi webhook Discord RTRw Studio Dashboard berhasil diverifikasi!',
            ]);

            $results['discord'] = $response->successful();
        }

        if ($settings->whatsapp_webhook_url) {
            $response = Http::timeout(10)->post($settings->whatsapp_webhook_url, [
                'event' => 'studio.webhook_test',
                'message' => '[RTRw Studio] Koneksi webhook WhatsApp berhasil diverifikasi!',
            ]);

            $results['whatsapp'] = $response->successful();
        }

        return $results;
    }
}
