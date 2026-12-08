<?php

namespace App\Http\Requests\Api;

use App\Models\IgPost;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StoreIntegrationIgPostMediaRequest extends FormRequest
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
            'replace' => ['nullable', 'boolean'],
            'sync_meta' => ['nullable', 'boolean'],
            'carousel_data' => ['nullable', 'array'],
            'slides' => ['required', 'array', 'min:1', 'max:10'],
            'slides.*' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:10240'],
        ];
    }

    /**
     * Configure the validator instance.
     *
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

                if ($this->boolean('replace')) {
                    return;
                }

                /** @var IgPost|null $igPost */
                $igPost = $this->route('igPost');

                if (! $igPost instanceof IgPost) {
                    return;
                }

                $existingCount = $igPost->media()->count();
                $incoming = $this->file('slides', []);
                $incomingCount = is_array($incoming) ? count($incoming) : 0;

                if (($existingCount + $incomingCount) > 10) {
                    $validator->errors()->add(
                        'slides',
                        'Maksimal 10 slide per konten Instagram (saat ini sudah ada '.$existingCount.' slide). Gunakan replace=true untuk menimpa slide lama.',
                    );
                }
            },
        ];
    }
}
