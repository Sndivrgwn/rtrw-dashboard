<?php

namespace App\Http\Requests\StudioSetting;

use Illuminate\Foundation\Http\FormRequest;

class UpdateStudioSettingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'discord_webhook_url' => ['nullable', 'url', 'max:500'],
            'whatsapp_webhook_url' => ['nullable', 'url', 'max:500'],
            'reminders_enabled' => ['required', 'boolean'],
            'reminder_lead_minutes' => ['required', 'integer', 'min:5', 'max:1440'],
            'carousel_maker_url' => ['nullable', 'url', 'max:500'],
        ];
    }
}
