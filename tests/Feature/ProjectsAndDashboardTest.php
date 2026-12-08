<?php

use App\Enums\IgPostPillar;
use App\Enums\IgPostStatus;
use App\Enums\ProjectStatus;
use App\Enums\ProjectType;
use App\Enums\TaskStatus;
use App\Models\IgPost;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('team members can create, update, and delete projects', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('projects.store'), [
            'name' => 'The 7 — Demo Build',
            'type' => ProjectType::Game->value,
            'status' => ProjectStatus::InProgress->value,
            'progress' => 40,
            'external_link' => 'https://github.com/rtrw-studio/the-7',
            'deadline' => now()->addDays(20)->toDateString(),
        ])
        ->assertRedirect(route('projects.index'));

    $project = Project::query()->where('name', 'The 7 — Demo Build')->first();
    expect($project)->not->toBeNull()
        ->and($project->progress)->toBe(40);

    $this->actingAs($user)
        ->put(route('projects.update', $project), [
            'name' => 'The 7 — Steam Demo',
            'type' => ProjectType::Game->value,
            'status' => ProjectStatus::Review->value,
            'progress' => 90,
        ])
        ->assertRedirect();

    expect($project->fresh()->name)->toBe('The 7 — Steam Demo')
        ->and($project->fresh()->progress)->toBe(90);

    $this->actingAs($user)
        ->delete(route('projects.destroy', $project))
        ->assertRedirect(route('projects.index'));

    expect(Project::query()->find($project->id))->toBeNull();
});

test('project progress must stay between 0 and 100', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('projects.store'), [
            'name' => 'Invalid Progress',
            'type' => ProjectType::Website->value,
            'status' => ProjectStatus::Planning->value,
            'progress' => 150,
        ])
        ->assertSessionHasErrors('progress');
});

test('team members can manage tasks and filter by assignee', function () {
    $alice = User::factory()->create(['name' => 'Alice']);
    $bob = User::factory()->create(['name' => 'Bob']);
    $project = Project::factory()->create();

    $this->actingAs($alice)
        ->post(route('tasks.store'), [
            'project_id' => $project->id,
            'assignee_id' => $alice->id,
            'title' => 'Implement inventory UI',
            'status' => TaskStatus::Todo->value,
            'due_date' => now()->addDays(2)->toDateString(),
        ])
        ->assertRedirect();

    $task = Task::query()->where('title', 'Implement inventory UI')->first();
    expect($task)->not->toBeNull();

    Task::factory()->create([
        'project_id' => $project->id,
        'assignee_id' => $bob->id,
        'title' => 'Draw background parallax',
    ]);

    // Filter tasks by Alice
    $this->actingAs($alice)
        ->get(route('projects.index', ['assignee' => $alice->id]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('projects/index')
            ->has('tasks', 1)
            ->where('tasks.0.title', 'Implement inventory UI'),
        );

    // Quick status transition
    $this->actingAs($alice)
        ->patch(route('tasks.status', $task), [
            'status' => TaskStatus::Done->value,
        ])
        ->assertRedirect();

    expect($task->fresh()->status)->toBe(TaskStatus::Done);

    // Delete task
    $this->actingAs($alice)
        ->delete(route('tasks.destroy', $task))
        ->assertRedirect();

    expect(Task::query()->find($task->id))->toBeNull();
});

test('dashboard computes accurate kpis, pillar distribution, weekly consistency, and upcoming posts', function () {
    $user = User::factory()->create();

    // 1 scheduled this week + 1 in review
    IgPost::factory()->create([
        'title' => 'Weekly Devlog Post',
        'pillar' => IgPostPillar::Devlog,
        'status' => IgPostStatus::Scheduled,
        'scheduled_at' => now()->startOfWeek()->addDay(),
        'created_by' => $user->id,
    ]);

    IgPost::factory()->create([
        'title' => 'Needs Lead Review',
        'pillar' => IgPostPillar::Education,
        'status' => IgPostStatus::Review,
        'scheduled_at' => now()->addDays(5),
        'created_by' => $user->id,
    ]);

    // 2 active projects (1 game, 1 web) + 1 completed project
    $gameProject = Project::factory()->create([
        'type' => ProjectType::Game,
        'status' => ProjectStatus::InProgress,
    ]);
    Project::factory()->create([
        'type' => ProjectType::Website,
        'status' => ProjectStatus::Review,
    ]);
    Project::factory()->completed()->create();

    // 1 due-soon open task, 1 due-soon done task (should not count), 1 far-future task
    Task::factory()->create([
        'project_id' => $gameProject->id,
        'assignee_id' => $user->id,
        'status' => TaskStatus::Doing,
        'due_date' => now()->addDays(2)->toDateString(),
    ]);
    Task::factory()->done()->create([
        'project_id' => $gameProject->id,
        'assignee_id' => $user->id,
        'due_date' => now()->addDay()->toDateString(),
    ]);
    Task::factory()->create([
        'project_id' => $gameProject->id,
        'assignee_id' => $user->id,
        'status' => TaskStatus::Todo,
        'due_date' => now()->addDays(15)->toDateString(),
    ]);

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->where('kpis.scheduledThisWeek', 1)
            ->where('kpis.needsReview', 1)
            ->where('kpis.activeProjects', 2)
            ->where('kpis.activeGameProjects', 1)
            ->where('kpis.activeWebProjects', 1)
            ->where('kpis.dueSoonTasks', 1)
            ->has('pillarDistribution', 4)
            ->has('weeklyConsistency', 6)
            ->has('upcomingPosts', 2),
        );
});
