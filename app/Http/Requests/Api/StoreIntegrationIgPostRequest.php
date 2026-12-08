<?php

namespace App\Http\Requests\Api;

use App\Enums\IgPostFormat;
use App\Enums\IgPostPillar;
use App\Enums\IgPostStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreIntegrationIgPostRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'caption' => ['nullable', 'string', 'max:2200'],
            'hashtags' => ['nullable', 'string', 'max:1000'],
            'format' => ['nullable', Rule::enum(IgPostFormat::class)],
            'pillar' => ['nullable', Rule::enum(IgPostPillar::class)],
            'status' => ['nullable', Rule::enum(IgPostStatus::class)],
            'scheduled_at' => ['nullable', 'date'],
            'slides' => ['required', 'array', 'min:1', 'max:10'],
            'slides.*' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:10240'],
        ];
    }
}
