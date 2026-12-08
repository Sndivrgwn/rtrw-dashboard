<?php

namespace App\Http\Requests\Api;

use App\Enums\IgPostFormat;
use App\Enums\IgPostPillar;
use App\Enums\IgPostStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreIntegrationIgPostRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $raw = $this->input('carousel_data');

        if (is_string($raw) && $raw !== '') {
            $decoded = json_decode($raw, true);
            if (is_array($decoded)) {
                $this->merge(['carousel_data' => $decoded]);
            }
        }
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
            'carousel_data' => ['nullable', 'array', 'required_without:slides'],
            'slides' => ['nullable', 'array', 'required_without:carousel_data', 'max:10'],
            'slides.*' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:10240'],
        ];
    }

    /**
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $data = $this->input('carousel_data');

                if (is_array($data) && isset($data['slides']) && (! is_array($data['slides']) || count($data['slides']) > 10)) {
                    $validator->errors()->add('carousel_data.slides', 'Maksimal 10 slide di dalam carousel_data.');
                }
            },
        ];
    }
}
