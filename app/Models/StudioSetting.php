<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string|null $discord_webhook_url
 * @property string|null $whatsapp_webhook_url
 * @property bool $reminders_enabled
 * @property int $reminder_lead_minutes
 * @property string|null $carousel_maker_url
 * @property string|null $integration_api_token
 * @property string|null $logo_path
 * @property string|null $favicon_path
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'discord_webhook_url',
    'whatsapp_webhook_url',
    'reminders_enabled',
    'reminder_lead_minutes',
    'carousel_maker_url',
    'integration_api_token',
    'logo_path',
    'favicon_path',
])]
class StudioSetting extends Model
{
    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'reminders_enabled' => 'boolean',
            'reminder_lead_minutes' => 'integer',
        ];
    }

    public static function current(): self
    {
        $existing = self::query()->first();

        if ($existing instanceof self) {
            return $existing;
        }

        return self::query()->create([
            'reminders_enabled' => true,
            'reminder_lead_minutes' => 60,
        ]);
    }
}
