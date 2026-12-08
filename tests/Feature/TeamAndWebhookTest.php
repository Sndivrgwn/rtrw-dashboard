<?php

use App\Enums\IgPostStatus;
use App\Enums\UserDivision;
use App\Enums\UserRole;
use App\Models\IgPost;
use App\Models\StudioSetting;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

test('super admin can create, update, and delete team members with avatar', function () {
    Storage::fake('public');
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->post(route('team.members.store'), [
            'name' => 'Dina Pixel',
            'email' => 'dina@rtrwstudio.com',
            'password' => 'secret123',
            'role' => UserRole::Member->value,
            'division' => UserDivision::Art2D->value,
            'avatar' => UploadedFile::fake()->image('dina.png', 256, 256),
        ])
        ->assertRedirect(route('team.index'));

    $member = User::query()->where('email', 'dina@rtrwstudio.com')->first();
    expect($member)->not->toBeNull()
        ->and($member->role)->toBe(UserRole::Member)
        ->and($member->division)->toBe(UserDivision::Art2D)
        ->and($member->avatar_path)->not->toBeNull();

    $this->actingAs($admin)
        ->post(route('team.members.update', $member), [
            'name' => 'Dina Pixel Lead',
            'email' => 'dina@rtrwstudio.com',
            'role' => UserRole::Admin->value,
            'division' => UserDivision::GameDev->value,
        ])
        ->assertRedirect();

    expect($member->fresh()->role)->toBe(UserRole::Admin)
        ->and($member->fresh()->division)->toBe(UserDivision::GameDev);

    // Admin cannot delete self
    $this->actingAs($admin)
        ->delete(route('team.members.destroy', $admin))
        ->assertStatus(422);

    // Admin can delete other member
    $this->actingAs($admin)
        ->delete(route('team.members.destroy', $member))
        ->assertRedirect(route('team.index'));

    expect(User::query()->find($member->id))->toBeNull();
});

test('core team members cannot manage other members or escalate own role', function () {
    $member = User::factory()->create(['role' => UserRole::Member]);
    $other = User::factory()->create(['role' => UserRole::Member]);

    $this->actingAs($member)
        ->get(route('team.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('team/index')
            ->where('canManageTeam', false),
        );

    // Cannot create new member
    $this->actingAs($member)
        ->post(route('team.members.store'), [
            'name' => 'Unauthorized',
            'email' => 'unauth@rtrwstudio.com',
            'password' => 'password123',
            'role' => UserRole::Member->value,
        ])
        ->assertForbidden();

    // Cannot delete another member
    $this->actingAs($member)
        ->delete(route('team.members.destroy', $other))
        ->assertForbidden();

    // Can edit own profile, but role escalation is ignored
    $this->actingAs($member)
        ->post(route('team.members.update', $member), [
            'name' => 'Updated Self',
            'email' => $member->email,
            'role' => UserRole::Admin->value,
            'division' => UserDivision::WebDev->value,
        ])
        ->assertRedirect();

    expect($member->fresh()->name)->toBe('Updated Self')
        ->and($member->fresh()->role)->toBe(UserRole::Member);
});

test('super admin can configure webhooks and send test notification', function () {
    Http::fake([
        'https://discord.com/*' => Http::response([], 204),
        'https://hooks.example.com/*' => Http::response(['ok' => true], 200),
    ]);

    $admin = User::factory()->admin()->create();
    $member = User::factory()->create();

    // Core team forbidden
    $this->actingAs($member)
        ->put(route('team.settings.webhooks.update'), [
            'discord_webhook_url' => 'https://discord.com/api/webhooks/123/abc',
            'reminders_enabled' => true,
            'reminder_lead_minutes' => 60,
        ])
        ->assertForbidden();

    // Super admin saves settings
    $this->actingAs($admin)
        ->put(route('team.settings.webhooks.update'), [
            'discord_webhook_url' => 'https://discord.com/api/webhooks/123/abc',
            'whatsapp_webhook_url' => 'https://hooks.example.com/wa',
            'reminders_enabled' => true,
            'reminder_lead_minutes' => 60,
        ])
        ->assertRedirect();

    $settings = StudioSetting::current();
    expect($settings->discord_webhook_url)->toBe('https://discord.com/api/webhooks/123/abc')
        ->and($settings->whatsapp_webhook_url)->toBe('https://hooks.example.com/wa');

    // Super admin triggers test webhook
    $this->actingAs($admin)
        ->post(route('team.settings.webhooks.test'))
        ->assertRedirect();

    Http::assertSentCount(2);
});

test('ig:send-reminders command notifies only scheduled posts due within lead window once', function () {
    Http::fake([
        '*' => Http::response([], 204),
    ]);

    StudioSetting::current()->update([
        'discord_webhook_url' => 'https://discord.com/api/webhooks/123/abc',
        'whatsapp_webhook_url' => 'https://hooks.example.com/wa',
        'reminders_enabled' => true,
        'reminder_lead_minutes' => 60,
    ]);

    $user = User::factory()->create();

    // Due in 30 minutes (SHOULD notify)
    $duePost = IgPost::factory()->create([
        'title' => 'Due Soon Devlog',
        'status' => IgPostStatus::Scheduled,
        'scheduled_at' => now()->addMinutes(30),
        'reminder_sent_at' => null,
        'created_by' => $user->id,
    ]);

    // Due in 3 hours (outside 60-minute window -> skip)
    $laterPost = IgPost::factory()->create([
        'title' => 'Later Post',
        'status' => IgPostStatus::Scheduled,
        'scheduled_at' => now()->addHours(3),
        'reminder_sent_at' => null,
        'created_by' => $user->id,
    ]);

    // Draft due in 20 minutes (not scheduled -> skip)
    IgPost::factory()->create([
        'title' => 'Draft Post',
        'status' => IgPostStatus::Draft,
        'scheduled_at' => now()->addMinutes(20),
        'reminder_sent_at' => null,
        'created_by' => $user->id,
    ]);

    $this->artisan('ig:send-reminders')
        ->expectsOutput('Sent 1 IG schedule reminder(s).')
        ->assertSuccessful();

    expect($duePost->fresh()->reminder_sent_at)->not->toBeNull()
        ->and($laterPost->fresh()->reminder_sent_at)->toBeNull();

    Http::assertSentCount(2); // 1 Discord + 1 WhatsApp

    // Running again should not duplicate reminders
    $this->artisan('ig:send-reminders')
        ->expectsOutput('Sent 0 IG schedule reminder(s).')
        ->assertSuccessful();

    Http::assertSentCount(2);
});

test('only super admin can upload and reset studio logo and favicon', function () {
    Storage::fake('public');
    $admin = User::factory()->admin()->create();
    $member = User::factory()->create();

    // Core team forbidden
    $this->actingAs($member)
        ->post(route('team.settings.branding.update'), [
            'logo' => UploadedFile::fake()->image('logo.png', 256, 256),
        ])
        ->assertForbidden();

    // Super admin uploads logo & favicon
    $this->actingAs($admin)
        ->post(route('team.settings.branding.update'), [
            'logo' => UploadedFile::fake()->image('logo.png', 256, 256),
            'favicon' => UploadedFile::fake()->image('favicon.png', 64, 64),
        ])
        ->assertRedirect();

    $settings = StudioSetting::current();
    expect($settings->logo_path)->not->toBeNull()
        ->and($settings->favicon_path)->not->toBeNull();

    // Super admin resets branding
    $this->actingAs($admin)
        ->post(route('team.settings.branding.update'), [
            'reset_logo' => true,
            'reset_favicon' => true,
        ])
        ->assertRedirect();

    $settings->refresh();
    expect($settings->logo_path)->toBeNull()
        ->and($settings->favicon_path)->toBeNull();
});

test('responses include defensive security headers', function () {
    $this->get(route('home'))
        ->assertOk()
        ->assertHeader('X-Content-Type-Options', 'nosniff')
        ->assertHeader('X-Frame-Options', 'SAMEORIGIN')
        ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
});
