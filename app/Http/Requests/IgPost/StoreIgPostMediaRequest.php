<?php

namespace App\Http\Requests\IgPost;

use App\Models\IgPost;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StoreIgPostMediaRequest extends FormRequest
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
                        'Maksimal 10 slide per konten Instagram (saat ini sudah ada '.$existingCount.' slide).',
                    );
                }
            },
        ];
    }
}
