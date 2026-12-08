<?php

namespace App\Http\Requests\IgPost;

use Illuminate\Foundation\Http\FormRequest;

class ReorderIgPostMediaRequest extends FormRequest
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
            'media_ids' => ['required', 'array', 'min:1'],
            'media_ids.*' => ['required', 'integer', 'distinct', 'exists:ig_post_media,id'],
        ];
    }
}
