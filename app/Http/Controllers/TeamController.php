<?php

namespace App\Http\Controllers;

use App\Http\Requests\Team\StoreTeamMemberRequest;
use App\Http\Requests\Team\UpdateTeamMemberRequest;
use App\Models\StudioSetting;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class TeamController extends Controller
{
    public function index(Request $request): Response
    {
        $members = User::query()
            ->select(['id', 'name', 'email', 'role', 'division', 'avatar_path', 'created_at'])
            ->orderByRaw("CASE WHEN role = 'admin' THEN 0 ELSE 1 END")
            ->orderBy('name')
            ->get();

        $settings = StudioSetting::current();

        $canManageTeam = $request->user()?->isAdmin() ?? false;

        return Inertia::render('team/index', [
            'members' => $members,
            'studioSettings' => [
                'discord_webhook_url' => $settings->discord_webhook_url,
                'whatsapp_webhook_url' => $settings->whatsapp_webhook_url,
                'reminders_enabled' => $settings->reminders_enabled,
                'reminder_lead_minutes' => $settings->reminder_lead_minutes,
                'carousel_maker_url' => $settings->carousel_maker_url,
                'integration_api_token' => $canManageTeam ? $settings->integration_api_token : null,
            ],
            'integrationBaseUrl' => url('/api/v1/integrations/ig-posts'),
            'canManageTeam' => $canManageTeam,
        ]);
    }

    public function store(StoreTeamMemberRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        unset($validated['avatar']);

        $disk = (string) config('filesystems.media_disk', 'public');
        $avatarPath = null;
        $avatar = $request->file('avatar');
        if ($avatar instanceof UploadedFile) {
            $stored = $avatar->store('avatars', $disk);
            if ($stored !== false) {
                $avatarPath = Storage::disk($disk)->url($stored);
            }
        }

        User::query()->create([
            ...$validated,
            'avatar_path' => $avatarPath,
            'email_verified_at' => now(),
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Anggota tim baru berhasil ditambahkan.',
        ]);

        return to_route('team.index');
    }

    public function update(UpdateTeamMemberRequest $request, User $member): RedirectResponse
    {
        $validated = $request->validated();
        unset($validated['avatar']);

        // Only Super Admin may change roles
        if (! ($request->user()?->isAdmin() ?? false)) {
            unset($validated['role']);
        }

        if (empty($validated['password'])) {
            unset($validated['password']);
        }

        $disk = (string) config('filesystems.media_disk', 'public');
        $avatar = $request->file('avatar');
        if ($avatar instanceof UploadedFile) {
            $this->deleteStoredAvatar($member->avatar_path);
            $stored = $avatar->store('avatars', $disk);
            if ($stored !== false) {
                $validated['avatar_path'] = Storage::disk($disk)->url($stored);
            }
        }

        $member->update($validated);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Profil anggota tim diperbarui.',
        ]);

        return back();
    }

    public function destroy(Request $request, User $member): RedirectResponse
    {
        $actor = $request->user();
        abort_unless($actor !== null && $actor->isAdmin(), 403);
        abort_if($actor->id === $member->id, 422, 'Tidak dapat menghapus akun sendiri.');

        $this->deleteStoredAvatar($member->avatar_path);
        $member->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Anggota tim dihapus.',
        ]);

        return to_route('team.index');
    }

    private function deleteStoredAvatar(?string $avatarUrl): void
    {
        if (! $avatarUrl) {
            return;
        }

        $disk = (string) config('filesystems.media_disk', 'public');
        $prefix = Storage::disk($disk)->url('');
        if (str_starts_with($avatarUrl, $prefix)) {
            $relative = ltrim(substr($avatarUrl, strlen($prefix)), '/');
            Storage::disk($disk)->delete($relative);
        }
    }
}
