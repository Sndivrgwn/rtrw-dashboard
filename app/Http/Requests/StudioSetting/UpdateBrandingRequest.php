<?php

namespace App\Http\Requests\StudioSetting;

use Illuminate\Foundation\Http\FormRequest;

class UpdateBrandingRequest extends FormRequest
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
            'logo' => ['nullable', 'file', 'mimes:png,jpg,jpeg,webp,svg', 'max:2048'],
            'favicon' => ['nullable', 'file', 'mimes:png,svg,ico,webp', 'max:1024'],
            'reset_logo' => ['nullable', 'boolean'],
            'reset_favicon' => ['nullable', 'boolean'],
        ];
    }
}
