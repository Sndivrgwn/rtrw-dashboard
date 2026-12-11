<?php

use App\Enums\CalendarEventCategory;
use App\Enums\IgPostStatus;
use App\Enums\PostStatus;
use App\Models\CalendarEvent;
use App\Models\IgPost;
use App\Models\Post;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('guests are redirected away from the studio calendar', function () {
    $this->get(route('calendar.index'))
        ->assertRedirect(route('login'));
});

test('calendar aggregates ig posts, blog posts, projects, tasks, and manual events', function () {
    $user = User::factory()->create();

    IgPost::factory()->create([
        'title' => 'Devlog Carousel #1',
        'status' => IgPostStatus::Scheduled,
        'scheduled_at' => now()->addDays(2),
    ]);

    Post::factory()->create([
        'title' => 'Behind The Scenes Blog',
        'status' => PostStatus::Published,
        'author_id' => $user->id,
        'published_at' => now()->addDays(3),
    ]);

    $project = Project::factory()->create([
        'name' => 'RTRw Game Alpha',
        'deadline' => now()->addDays(5)->toDateString(),
    ]);

    Task::factory()->create([
        'project_id' => $project->id,
        'assignee_id' => $user->id,
        'title' => 'Polish Combat VFX',
        'due_date' => now()->addDays(4)->toDateString(),
    ]);

    CalendarEvent::factory()->create([
        'title' => 'Weekly Studio Sync',
        'category' => CalendarEventCategory::Meeting,
        'starts_at' => now()->addDay(),
        'created_by' => $user->id,
    ]);

    $this->actingAs($user)
        ->get(route('calendar.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('calendar/index')
            ->has('events', 5)
            ->where('counts.ig_post', 1)
            ->where('counts.blog_post', 1)
            ->where('counts.project', 1)
            ->where('counts.task', 1)
            ->where('counts.manual', 1)
            ->where('filters.preset', 'all'),
        );
});

test('calendar supports preset, custom source, and search filters', function () {
    $user = User::factory()->create();

    IgPost::factory()->create([
        'title' => 'Launch Teaser IG',
        'scheduled_at' => now()->addDay(),
    ]);

    Post::factory()->create([
        'title' => 'Launch Devlog Blog',
        'author_id' => $user->id,
        'published_at' => now()->addDays(2),
    ]);

    $project = Project::factory()->create([
        'name' => 'Client Website',
        'deadline' => now()->addDays(4)->toDateString(),
    ]);

    Task::factory()->create([
        'project_id' => $project->id,
        'title' => 'Setup Production DNS',
        'due_date' => now()->addDays(3)->toDateString(),
    ]);

    CalendarEvent::factory()->create([
        'title' => 'Sprint Planning',
        'starts_at' => now()->addDays(5),
        'created_by' => $user->id,
    ]);

    // Preset: content only (IG + Blog)
    $this->actingAs($user)
        ->get(route('calendar.index', ['preset' => 'content']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('calendar/index')
            ->where('filters.preset', 'content')
            ->has('events', 2),
        );

    // Preset: projects only (Project + Task)
    $this->actingAs($user)
        ->get(route('calendar.index', ['preset' => 'projects']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('calendar/index')
            ->where('filters.preset', 'projects')
            ->has('events', 2),
        );

    // Custom sources + search
    $this->actingAs($user)
        ->get(route('calendar.index', [
            'sources' => 'blog_post,task',
            'search' => 'Launch',
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('calendar/index')
            ->where('filters.preset', 'custom')
            ->has('events', 1)
            ->where('events.0.title', 'Launch Devlog Blog'),
        );
});

test('team members can create, update, and delete manual calendar events', function () {
    $user = User::factory()->create();

    $start = now()->addDays(2)->setTime(10, 0)->format('Y-m-d\TH:i');
    $end = now()->addDays(2)->setTime(11, 30)->format('Y-m-d\TH:i');

    $this->actingAs($user)
        ->post(route('calendar.events.store'), [
            'title' => 'Playtest Internal',
            'category' => CalendarEventCategory::Milestone->value,
            'starts_at' => $start,
            'ends_at' => $end,
            'all_day' => false,
            'location' => 'Discord Voice',
            'description' => 'Review level 1-3 gameplay loop',
        ])
        ->assertRedirect();

    $event = CalendarEvent::query()->where('title', 'Playtest Internal')->first();
    expect($event)->not->toBeNull()
        ->and($event->category)->toBe(CalendarEventCategory::Milestone)
        ->and($event->created_by)->toBe($user->id);

    $this->actingAs($user)
        ->put(route('calendar.events.update', $event), [
            'title' => 'Playtest External Demo',
            'category' => CalendarEventCategory::Launch->value,
            'starts_at' => $start,
            'all_day' => true,
        ])
        ->assertRedirect();

    expect($event->fresh()->title)->toBe('Playtest External Demo')
        ->and($event->fresh()->category)->toBe(CalendarEventCategory::Launch)
        ->and($event->fresh()->all_day)->toBeTrue();

    $this->actingAs($user)
        ->delete(route('calendar.events.destroy', $event))
        ->assertRedirect();

    expect(CalendarEvent::query()->find($event->id))->toBeNull();
});

test('manual calendar event rejects end time earlier than start time', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('calendar.events.store'), [
            'title' => 'Invalid Range Event',
            'category' => CalendarEventCategory::General->value,
            'starts_at' => '2026-12-20 14:00:00',
            'ends_at' => '2026-12-20 12:00:00',
        ])
        ->assertSessionHasErrors('ends_at');
});
