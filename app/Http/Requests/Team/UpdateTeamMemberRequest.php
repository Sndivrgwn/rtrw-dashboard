<?php

namespace App\Http\Requests\Team;

use App\Enums\UserDivision;
use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTeamMemberRequest extends FormRequest
{
    public function authorize(): bool
    {
        $actor = $this->user();
        /** @var User|null $member */
        $member = $this->route('member');

        if (! $actor || ! $member instanceof User) {
            return false;
        }

        return $actor->isAdmin() || $actor->id === $member->id;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        /** @var User|null $member */
        $member = $this->route('member');
        $memberId = $member instanceof User ? $member->id : null;

        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users', 'email')->ignore($memberId)],
            'password' => ['nullable', 'string', 'min:8'],
            'role' => ['sometimes', Rule::enum(UserRole::class)],
            'division' => ['nullable', Rule::enum(UserDivision::class)],
            'avatar' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ];
    }
}
