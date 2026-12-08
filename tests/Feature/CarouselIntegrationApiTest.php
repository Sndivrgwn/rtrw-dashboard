<?php

use App\Enums\IgPostPillar;
use App\Enums\IgPostStatus;
use App\Models\IgPost;
use App\Models\IgPostMedia;
use App\Models\StudioSetting;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

test('integration api returns 503 when no token is configured and 401 for invalid tokens', function () {
    StudioSetting::current()->update(['integration_api_token' => null]);

    $this->getJson('/api/v1/integrations/ig-posts')
        ->assertStatus(503);

    StudioSetting::current()->update(['integration_api_token' => 'rtrw_valid_token_123']);

    $this->getJson('/api/v1/integrations/ig-posts')
        ->assertUnauthorized();

    $this->withToken('rtrw_wrong_token')
        ->getJson('/api/v1/integrations/ig-posts')
        ->assertUnauthorized();
});

test('carousel maker can list non-published ig posts via bearer or x-studio-token header', function () {
    StudioSetting::current()->update(['integration_api_token' => 'rtrw_secret_token']);
    $user = User::factory()->admin()->create();

    IgPost::factory()->create([
        'title' => 'Active Draft Post',
        'status' => IgPostStatus::Draft,
        'created_by' => $user->id,
    ]);

    IgPost::factory()->published()->create([
        'title' => 'Already Published Post',
        'created_by' => $user->id,
    ]);

    $this->withToken('rtrw_secret_token')
        ->getJson('/api/v1/integrations/ig-posts')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.title', 'Active Draft Post');

    $this->withHeader('X-Studio-Token', 'rtrw_secret_token')
        ->getJson('/api/v1/integrations/ig-posts')
        ->assertOk()
        ->assertJsonCount(1, 'data');
});

test('carousel maker can push a new ig post with slides', function () {
    Storage::fake('public');
    StudioSetting::current()->update(['integration_api_token' => 'rtrw_secret_token']);
    User::factory()->admin()->create();

    $response = $this->withToken('rtrw_secret_token')
        ->post('/api/v1/integrations/ig-posts', [
            'title' => 'Exported from Carousel Maker',
            'caption' => 'Auto-pushed carousel slides.',
            'pillar' => IgPostPillar::Devlog->value,
            'slides' => [
                UploadedFile::fake()->image('slide-01.png', 1080, 1350),
                UploadedFile::fake()->image('slide-02.png', 1080, 1350),
            ],
        ], ['Accept' => 'application/json']);

    $response->assertCreated()
        ->assertJsonPath('data.title', 'Exported from Carousel Maker')
        ->assertJsonPath('data.slides_count', 2)
        ->assertJsonCount(2, 'data.slides');

    $post = IgPost::query()->with('media')->where('title', 'Exported from Carousel Maker')->first();
    expect($post)->not->toBeNull()
        ->and($post->media)->toHaveCount(2);

    foreach ($post->media as $media) {
        Storage::disk('public')->assertExists($media->file_path);
    }
});

test('carousel maker can attach and replace slides on an existing ig post', function () {
    Storage::fake('public');
    StudioSetting::current()->update(['integration_api_token' => 'rtrw_secret_token']);
    $user = User::factory()->admin()->create();
    $post = IgPost::factory()->create(['created_by' => $user->id]);

    $oldPath = "ig-posts/{$post->id}/old.png";
    Storage::disk('public')->put($oldPath, 'OLDDATA');
    IgPostMedia::factory()->create([
        'ig_post_id' => $post->id,
        'file_path' => $oldPath,
        'file_name' => 'old.png',
        'sort_order' => 0,
    ]);

    // Append 1 slide (total = 2)
    $this->withToken('rtrw_secret_token')
        ->post("/api/v1/integrations/ig-posts/{$post->id}/media", [
            'slides' => [
                UploadedFile::fake()->image('appended.png', 1080, 1350),
            ],
        ], ['Accept' => 'application/json'])
        ->assertOk()
        ->assertJsonPath('data.slides_count', 2);

    // Replace all slides with 2 new ones
    $this->withToken('rtrw_secret_token')
        ->post("/api/v1/integrations/ig-posts/{$post->id}/media", [
            'replace' => true,
            'slides' => [
                UploadedFile::fake()->image('new-01.png', 1080, 1350),
                UploadedFile::fake()->image('new-02.png', 1080, 1350),
            ],
        ], ['Accept' => 'application/json'])
        ->assertOk()
        ->assertJsonPath('data.slides_count', 2)
        ->assertJsonPath('data.slides.0.file_name', 'new-01.png');

    Storage::disk('public')->assertMissing($oldPath);
    expect($post->media()->count())->toBe(2);
});

test('only super admin can rotate integration api token', function () {
    $admin = User::factory()->admin()->create();
    $member = User::factory()->create();

    $this->actingAs($member)
        ->post(route('team.settings.integration.rotate-token'))
        ->assertForbidden();

    $this->actingAs($admin)
        ->post(route('team.settings.integration.rotate-token'))
        ->assertRedirect();

    $token = StudioSetting::current()->integration_api_token;
    expect($token)->toBeString()
        ->and(str_starts_with($token, 'rtrw_'))->toBeTrue();
});

test('cron ig-reminders endpoint requires valid CRON_SECRET bearer token', function () {
    config()->set('services.cron.secret', 'vercel_cron_secret_test');

    $this->getJson('/api/v1/cron/ig-reminders')
        ->assertUnauthorized();

    $this->withToken('wrong_secret')
        ->getJson('/api/v1/cron/ig-reminders')
        ->assertUnauthorized();

    $this->withToken('vercel_cron_secret_test')
        ->getJson('/api/v1/cron/ig-reminders')
        ->assertOk()
        ->assertJsonPath('status', 'ok');
});

test('carousel maker can pull single post json, save draft json, and sync title/caption', function () {
    StudioSetting::current()->update(['integration_api_token' => 'rtrw_secret_token']);
    $user = User::factory()->admin()->create();
    $post = IgPost::factory()->create([
        'title' => 'Initial Draft',
        'caption' => 'Old caption',
        'created_by' => $user->id,
    ]);

    $templateJson = [
        'title' => 'Integer Scaling & Pixel Art Tajam',
        'caption' => 'Kenapa sprite pixel art sering terlihat buram?',
        'captionOptions' => [
            ['label' => 'Edukasi', 'text' => 'Kenapa sprite pixel art sering terlihat buram?'],
        ],
        'slides' => [
            [
                'id' => 'slide-1',
                'name' => '01-hook',
                'theme' => 'dark',
                'role' => 'cover',
                'elements' => [],
            ],
        ],
    ];

    // Save draft JSON via PUT with sync_meta=true
    $this->withToken('rtrw_secret_token')
        ->putJson("/api/v1/integrations/ig-posts/{$post->id}/carousel-data", [
            'sync_meta' => true,
            'carousel_data' => $templateJson,
        ])
        ->assertOk()
        ->assertJsonPath('data.title', 'Integer Scaling & Pixel Art Tajam')
        ->assertJsonPath('data.has_carousel_data', true)
        ->assertJsonPath('data.carousel_data.slides.0.name', '01-hook');

    // Pull single post JSON via GET
    $this->withToken('rtrw_secret_token')
        ->getJson("/api/v1/integrations/ig-posts/{$post->id}")
        ->assertOk()
        ->assertJsonPath('data.has_carousel_data', true)
        ->assertJsonPath('data.carousel_data.title', 'Integer Scaling & Pixel Art Tajam')
        ->assertJsonPath('data.caption', 'Kenapa sprite pixel art sering terlihat buram?');
});

test('carousel maker can create a json-only draft post without rendered slides', function () {
    StudioSetting::current()->update(['integration_api_token' => 'rtrw_secret_token']);
    User::factory()->admin()->create();

    $this->withToken('rtrw_secret_token')
        ->postJson('/api/v1/integrations/ig-posts', [
            'title' => 'JSON Only Draft',
            'carousel_data' => [
                'title' => 'JSON Only Draft',
                'caption' => 'Auto-filled caption from JSON',
                'slides' => [
                    ['id' => 'slide-1', 'name' => '01-hook', 'elements' => []],
                ],
            ],
        ])
        ->assertCreated()
        ->assertJsonPath('data.has_carousel_data', true)
        ->assertJsonPath('data.caption', 'Auto-filled caption from JSON')
        ->assertJsonPath('data.slides_count', 0);
});
