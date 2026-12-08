<?php

use App\Enums\IgPostFormat;
use App\Enums\IgPostPillar;
use App\Enums\IgPostStatus;
use App\Models\IgPost;
use App\Models\IgPostMedia;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

test('authenticated team members can list and filter ig posts', function () {
    $user = User::factory()->create();

    IgPost::factory()->create([
        'title' => 'Devlog The 7 Combat',
        'pillar' => IgPostPillar::Devlog,
        'format' => IgPostFormat::Carousel,
        'status' => IgPostStatus::Scheduled,
        'created_by' => $user->id,
    ]);

    IgPost::factory()->create([
        'title' => 'Client Website Launch',
        'pillar' => IgPostPillar::Portfolio,
        'format' => IgPostFormat::Single,
        'status' => IgPostStatus::Draft,
        'created_by' => $user->id,
    ]);

    $this->actingAs($user)
        ->get(route('ig-scheduler.index', ['pillar' => 'devlog', 'status' => 'scheduled']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('ig-scheduler/index')
            ->has('posts', 1)
            ->where('posts.0.title', 'Devlog The 7 Combat')
            ->has('teamMembers'),
        );
});

test('team members can create an ig post with initial carousel slides', function () {
    Storage::fake('public');
    $user = User::factory()->create();
    $designer = User::factory()->create();

    $response = $this->actingAs($user)->post(route('ig-scheduler.posts.store'), [
        'title' => 'Carousel Tutorial UI',
        'caption' => 'Tips desain dashboard minimalis.',
        'hashtags' => '#rtrwstudio #uidesign',
        'format' => IgPostFormat::Carousel->value,
        'pillar' => IgPostPillar::Education->value,
        'status' => IgPostStatus::Draft->value,
        'scheduled_at' => now()->addDays(3)->format('Y-m-d\TH:i'),
        'copywriter_id' => $user->id,
        'designer_id' => $designer->id,
        'slides' => [
            UploadedFile::fake()->image('slide-1.png', 1080, 1080),
            UploadedFile::fake()->image('slide-2.png', 1080, 1080),
        ],
    ]);

    $response->assertRedirect(route('ig-scheduler.index'));

    $post = IgPost::query()->with('media')->where('title', 'Carousel Tutorial UI')->first();
    expect($post)->not->toBeNull()
        ->and($post->created_by)->toBe($user->id)
        ->and($post->media)->toHaveCount(2);

    foreach ($post->media as $media) {
        Storage::disk('public')->assertExists($media->file_path);
    }
});

test('creating an ig post rejects captions over 2200 characters', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('ig-scheduler.posts.store'), [
            'title' => 'Too Long Caption',
            'caption' => str_repeat('a', 2201),
            'format' => IgPostFormat::Single->value,
            'pillar' => IgPostPillar::Studio->value,
            'status' => IgPostStatus::Idea->value,
        ])
        ->assertSessionHasErrors('caption');
});

test('team members can update an ig post and transition status to published', function () {
    $user = User::factory()->create();
    $post = IgPost::factory()->create([
        'status' => IgPostStatus::Review,
        'published_at' => null,
        'created_by' => $user->id,
    ]);

    $this->actingAs($user)
        ->put(route('ig-scheduler.posts.update', $post), [
            'title' => 'Updated Devlog Title',
            'caption' => 'Updated caption text',
            'hashtags' => '#rtrwstudio',
            'format' => IgPostFormat::Carousel->value,
            'pillar' => IgPostPillar::Devlog->value,
            'status' => IgPostStatus::Scheduled->value,
            'scheduled_at' => now()->addDays(2)->format('Y-m-d\TH:i'),
        ])
        ->assertRedirect();

    expect($post->fresh()->title)->toBe('Updated Devlog Title')
        ->and($post->fresh()->status)->toBe(IgPostStatus::Scheduled);

    $this->actingAs($user)
        ->patch(route('ig-scheduler.posts.status', $post), [
            'status' => IgPostStatus::Published->value,
        ])
        ->assertRedirect();

    expect($post->fresh()->status)->toBe(IgPostStatus::Published)
        ->and($post->fresh()->published_at)->not->toBeNull();
});

test('team members can upload, reorder, delete carousel slides, and enforce 10 slide cap', function () {
    Storage::fake('public');
    $user = User::factory()->create();
    $post = IgPost::factory()->create(['created_by' => $user->id]);

    $this->actingAs($user)
        ->post(route('ig-scheduler.posts.media.store', $post), [
            'slides' => [
                UploadedFile::fake()->image('a.png'),
                UploadedFile::fake()->image('b.png'),
                UploadedFile::fake()->image('c.png'),
            ],
        ])
        ->assertRedirect();

    $slides = $post->media()->get();
    expect($slides)->toHaveCount(3);

    // Reorder: [c, a, b]
    $reorderedIds = [$slides[2]->id, $slides[0]->id, $slides[1]->id];
    $this->actingAs($user)
        ->patch(route('ig-scheduler.posts.media.reorder', $post), [
            'media_ids' => $reorderedIds,
        ])
        ->assertRedirect();

    expect($post->media()->pluck('id')->all())->toBe($reorderedIds);

    // Enforce 10-slide cap (3 existing + 8 new = 11 -> rejected)
    $tooManySlides = array_map(
        fn (int $n) => UploadedFile::fake()->image("extra-{$n}.png"),
        range(1, 8),
    );

    $this->actingAs($user)
        ->post(route('ig-scheduler.posts.media.store', $post), [
            'slides' => $tooManySlides,
        ])
        ->assertSessionHasErrors('slides');

    // Delete a slide
    $targetMedia = $slides[0];
    $this->actingAs($user)
        ->delete(route('ig-scheduler.posts.media.destroy', [$post, $targetMedia]))
        ->assertRedirect();

    Storage::disk('public')->assertMissing($targetMedia->file_path);
    expect($post->media()->count())->toBe(2);
});

test('cannot delete media belonging to another ig post', function () {
    $user = User::factory()->create();
    $postA = IgPost::factory()->create(['created_by' => $user->id]);
    $postB = IgPost::factory()->create(['created_by' => $user->id]);
    $mediaOnB = IgPostMedia::factory()->create(['ig_post_id' => $postB->id]);

    $this->actingAs($user)
        ->delete(route('ig-scheduler.posts.media.destroy', [$postA, $mediaOnB]))
        ->assertNotFound();
});

test('team members can download all carousel slides as a numbered zip archive', function () {
    Storage::fake('public');
    $user = User::factory()->create();
    $post = IgPost::factory()->create([
        'title' => 'The 7 Boss Reveal',
        'created_by' => $user->id,
    ]);

    Storage::disk('public')->put("ig-posts/{$post->id}/first.png", 'PNGDATA1');
    Storage::disk('public')->put("ig-posts/{$post->id}/second.png", 'PNGDATA2');

    IgPostMedia::factory()->create([
        'ig_post_id' => $post->id,
        'file_path' => "ig-posts/{$post->id}/first.png",
        'file_name' => 'cover.png',
        'sort_order' => 0,
    ]);
    IgPostMedia::factory()->create([
        'ig_post_id' => $post->id,
        'file_path' => "ig-posts/{$post->id}/second.png",
        'file_name' => 'detail.png',
        'sort_order' => 1,
    ]);

    $response = $this->actingAs($user)
        ->get(route('ig-scheduler.posts.media.download-zip', $post));

    $response->assertOk()
        ->assertHeader('Content-Type', 'application/zip')
        ->assertHeader('Content-Disposition', 'attachment; filename="the-7-boss-reveal-carousel.zip"');

    $binary = $response->getContent();
    expect(str_starts_with($binary, "PK\x03\x04"))->toBeTrue()
        ->and($binary)->toContain('01-cover.png')
        ->and($binary)->toContain('02-detail.png');
});

test('downloading zip for a post with no media returns 404', function () {
    $user = User::factory()->create();
    $post = IgPost::factory()->create(['created_by' => $user->id]);

    $this->actingAs($user)
        ->get(route('ig-scheduler.posts.media.download-zip', $post))
        ->assertNotFound();
});

test('deleting an ig post removes its stored media files', function () {
    Storage::fake('public');
    $user = User::factory()->create();
    $post = IgPost::factory()->create(['created_by' => $user->id]);

    $path = "ig-posts/{$post->id}/slide.png";
    Storage::disk('public')->put($path, 'PNGDATA');

    IgPostMedia::factory()->create([
        'ig_post_id' => $post->id,
        'file_path' => $path,
        'file_name' => 'slide.png',
        'sort_order' => 0,
    ]);

    $this->actingAs($user)
        ->delete(route('ig-scheduler.posts.destroy', $post))
        ->assertRedirect(route('ig-scheduler.index'));

    expect(IgPost::query()->find($post->id))->toBeNull();
    Storage::disk('public')->assertMissing($path);
});
