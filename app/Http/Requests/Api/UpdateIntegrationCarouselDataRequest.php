<?php

namespace App\Http\Requests\Api;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class UpdateIntegrationCarouselDataRequest extends FormRequest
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
            'carousel_data' => ['required', 'array'],
            'sync_meta' => ['nullable', 'boolean'],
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

                if (! is_array($data)) {
                    return;
                }

                $slides = $data['slides'] ?? null;

                if (! is_array($slides) || count($slides) < 1 || count($slides) > 10) {
                    $validator->errors()->add('carousel_data.slides', 'Template carousel_data harus memiliki 1 sampai 10 slide.');
                }
            },
        ];
    }
}
