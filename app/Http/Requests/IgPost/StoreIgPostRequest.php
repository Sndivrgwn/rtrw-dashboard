<?php

namespace App\Http\Requests\IgPost;

use App\Enums\IgPostFormat;
use App\Enums\IgPostPillar;
use App\Enums\IgPostStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreIgPostRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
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
            'format' => ['required', Rule::enum(IgPostFormat::class)],
            'pillar' => ['required', Rule::enum(IgPostPillar::class)],
            'status' => ['required', Rule::enum(IgPostStatus::class)],
            'scheduled_at' => ['nullable', 'date'],
            'instagram_url' => ['nullable', 'url', 'max:500'],
            'copywriter_id' => ['nullable', 'integer', 'exists:users,id'],
            'designer_id' => ['nullable', 'integer', 'exists:users,id'],
            'slides' => ['nullable', 'array', 'max:10'],
            'slides.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:10240'],
        ];
    }
}
