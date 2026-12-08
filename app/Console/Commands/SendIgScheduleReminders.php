<?php

namespace App\Console\Commands;

use App\Enums\IgPostStatus;
use App\Models\IgPost;
use App\Models\StudioSetting;
use App\Services\StudioWebhookNotifier;
use Illuminate\Console\Command;

class SendIgScheduleReminders extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'ig:send-reminders';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Send Discord/WhatsApp webhook reminders for scheduled IG posts due within the configured lead time';

    public function handle(StudioWebhookNotifier $notifier): int
    {
        $settings = StudioSetting::current();

        if (! $settings->reminders_enabled) {
            $this->info('IG schedule reminders are disabled.');

            return self::SUCCESS;
        }

        if (! $settings->discord_webhook_url && ! $settings->whatsapp_webhook_url) {
            $this->info('No webhook URL configured.');

            return self::SUCCESS;
        }

        $now = now();
        $windowEnd = $now->copy()->addMinutes(max(5, $settings->reminder_lead_minutes));

        $duePosts = IgPost::query()
            ->with(['copywriter:id,name', 'designer:id,name', 'media:id,ig_post_id'])
            ->where('status', IgPostStatus::Scheduled)
            ->whereNull('reminder_sent_at')
            ->whereBetween('scheduled_at', [$now, $windowEnd])
            ->get();

        $sentCount = 0;

        foreach ($duePosts as $post) {
            $result = $notifier->sendIgPostReminder($post, $settings);

            if ($result['discord'] || $result['whatsapp']) {
                $post->update(['reminder_sent_at' => now()]);
                $sentCount++;
            }
        }

        $this->info("Sent {$sentCount} IG schedule reminder(s).");

        return self::SUCCESS;
    }
}
