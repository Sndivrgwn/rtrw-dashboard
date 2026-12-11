<?php

namespace App\Http\Controllers;

use App\Http\Requests\CalendarEvent\StoreCalendarEventRequest;
use App\Http\Requests\CalendarEvent\UpdateCalendarEventRequest;
use App\Models\CalendarEvent;
use App\Models\IgPost;
use App\Models\Post;
use App\Models\Project;
use App\Models\Task;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CalendarController extends Controller
{
    /**
     * @var list<string>
     */
    private const ALL_SOURCES = [
        'ig_post',
        'blog_post',
        'project',
        'task',
        'manual',
    ];

    /**
     * @var array<string, list<string>>
     */
    private const PRESETS = [
        'all' => self::ALL_SOURCES,
        'content' => ['ig_post', 'blog_post'],
        'projects' => ['project', 'task'],
        'ig' => ['ig_post'],
        'blog' => ['blog_post'],
        'manual' => ['manual'],
    ];

    public function index(Request $request): Response
    {
        $preset = $request->string('preset')->trim()->toString();
        $sourcesParam = $request->string('sources')->trim()->toString();
        $search = $request->string('search')->trim()->toString();

        $activeSources = $this->resolveActiveSources($preset, $sourcesParam);
        $resolvedPreset = $this->resolvePresetName($activeSources);

        $allEvents = collect();

        $igPosts = IgPost::query()
            ->select([
                'id',
                'title',
                'caption',
                'format',
                'pillar',
                'status',
                'scheduled_at',
                'published_at',
                'copywriter_id',
                'designer_id',
            ])
            ->with([
                'copywriter:id,name',
                'designer:id,name',
            ])
            ->withCount('media')
            ->where(function ($query): void {
                $query->whereNotNull('scheduled_at')
                    ->orWhereNotNull('published_at');
            })
            ->when($search !== '', fn ($query) => $query->where('title', 'like', "%{$search}%"))
            ->get();

        foreach ($igPosts as $post) {
            $refDate = $post->scheduled_at ?? $post->published_at;
            if ($refDate === null) {
                continue;
            }

            $allEvents->push([
                'id' => "ig_post-{$post->id}",
                'source' => 'ig_post',
                'source_id' => $post->id,
                'title' => $post->title,
                'date' => $refDate->toDateString(),
                'time' => $refDate->format('H:i'),
                'starts_at' => $refDate->toIso8601String(),
                'ends_at' => null,
                'all_day' => false,
                'status' => $post->status->value,
                'status_label' => $post->status->label(),
                'badge_label' => $post->pillar->label(),
                'subtitle' => "{$post->format->label()} · {$post->media_count} slide",
                'description' => $post->caption,
                'location' => null,
                'category' => null,
                'meta' => [
                    'pillar' => $post->pillar->value,
                    'format' => $post->format->value,
                    'copywriter' => $post->copywriter?->name,
                    'designer' => $post->designer?->name,
                ],
                'url' => route('ig-scheduler.index'),
                'editable' => false,
            ]);
        }

        $blogPosts = Post::query()
            ->select([
                'id',
                'title',
                'slug',
                'excerpt',
                'status',
                'category_id',
                'author_id',
                'published_at',
            ])
            ->with([
                'category:id,name',
                'author:id,name',
            ])
            ->whereNotNull('published_at')
            ->when($search !== '', fn ($query) => $query->where('title', 'like', "%{$search}%"))
            ->get();

        foreach ($blogPosts as $post) {
            if ($post->published_at === null) {
                continue;
            }

            $allEvents->push([
                'id' => "blog_post-{$post->id}",
                'source' => 'blog_post',
                'source_id' => $post->id,
                'title' => $post->title,
                'date' => $post->published_at->toDateString(),
                'time' => $post->published_at->format('H:i'),
                'starts_at' => $post->published_at->toIso8601String(),
                'ends_at' => null,
                'all_day' => false,
                'status' => strtolower($post->status->value),
                'status_label' => $post->status->label(),
                'badge_label' => $post->category?->name ?? 'Blog',
                'subtitle' => $post->author ? "Penulis: {$post->author->name}" : 'Artikel Blog',
                'description' => $post->excerpt,
                'location' => null,
                'category' => null,
                'meta' => [
                    'slug' => $post->slug,
                    'author' => $post->author?->name,
                    'category' => $post->category?->name,
                ],
                'url' => route('dashboard.posts.edit', $post),
                'editable' => false,
            ]);
        }

        $projects = Project::query()
            ->select(['id', 'name', 'type', 'status', 'progress', 'deadline', 'external_link'])
            ->withCount('tasks')
            ->whereNotNull('deadline')
            ->when($search !== '', fn ($query) => $query->where('name', 'like', "%{$search}%"))
            ->get();

        foreach ($projects as $project) {
            if ($project->deadline === null) {
                continue;
            }

            $allEvents->push([
                'id' => "project-{$project->id}",
                'source' => 'project',
                'source_id' => $project->id,
                'title' => $project->name,
                'date' => $project->deadline->toDateString(),
                'time' => null,
                'starts_at' => $project->deadline->toDateString(),
                'ends_at' => null,
                'all_day' => true,
                'status' => $project->status->value,
                'status_label' => $project->status->label(),
                'badge_label' => $project->type->label(),
                'subtitle' => "Deadline Proyek · {$project->progress}% ({$project->tasks_count} task)",
                'description' => null,
                'location' => $project->external_link,
                'category' => null,
                'meta' => [
                    'progress' => $project->progress,
                    'type' => $project->type->value,
                    'tasks_count' => $project->tasks_count,
                ],
                'url' => route('projects.index', ['project' => $project->id]),
                'editable' => false,
            ]);
        }

        $tasks = Task::query()
            ->select(['id', 'project_id', 'assignee_id', 'title', 'status', 'due_date'])
            ->with([
                'project:id,name',
                'assignee:id,name',
            ])
            ->whereNotNull('due_date')
            ->when($search !== '', fn ($query) => $query->where('title', 'like', "%{$search}%"))
            ->get();

        foreach ($tasks as $task) {
            if ($task->due_date === null) {
                continue;
            }

            $allEvents->push([
                'id' => "task-{$task->id}",
                'source' => 'task',
                'source_id' => $task->id,
                'title' => $task->title,
                'date' => $task->due_date->toDateString(),
                'time' => null,
                'starts_at' => $task->due_date->toDateString(),
                'ends_at' => null,
                'all_day' => true,
                'status' => $task->status->value,
                'status_label' => $task->status->label(),
                'badge_label' => $task->project?->name ?? 'Task',
                'subtitle' => $task->assignee ? "PIC: {$task->assignee->name}" : 'Belum ada PIC',
                'description' => null,
                'location' => null,
                'category' => null,
                'meta' => [
                    'project_id' => $task->project_id,
                    'project_name' => $task->project?->name,
                    'assignee' => $task->assignee?->name,
                ],
                'url' => route('projects.index', ['project' => $task->project_id]),
                'editable' => false,
            ]);
        }

        $manualEvents = CalendarEvent::query()
            ->with('creator:id,name')
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($subQuery) use ($search): void {
                    $subQuery->where('title', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%")
                        ->orWhere('location', 'like', "%{$search}%");
                });
            })
            ->get();

        foreach ($manualEvents as $event) {
            $allEvents->push([
                'id' => "manual-{$event->id}",
                'source' => 'manual',
                'source_id' => $event->id,
                'title' => $event->title,
                'date' => $event->starts_at->toDateString(),
                'time' => $event->all_day ? null : $event->starts_at->format('H:i'),
                'starts_at' => $event->starts_at->toIso8601String(),
                'ends_at' => $event->ends_at?->toIso8601String(),
                'all_day' => $event->all_day,
                'status' => $event->category->value,
                'status_label' => $event->category->label(),
                'badge_label' => $event->category->label(),
                'subtitle' => $event->location ?: ($event->all_day ? 'Sepanjang hari' : $event->starts_at->format('H:i').' WIB'),
                'description' => $event->description,
                'location' => $event->location,
                'category' => $event->category->value,
                'meta' => [
                    'creator' => $event->creator?->name,
                ],
                'url' => null,
                'editable' => true,
            ]);
        }

        $counts = [
            'ig_post' => $igPosts->count(),
            'blog_post' => $blogPosts->count(),
            'project' => $projects->count(),
            'task' => $tasks->count(),
            'manual' => $manualEvents->count(),
        ];

        $filteredEvents = $allEvents
            ->filter(fn (array $item): bool => in_array($item['source'], $activeSources, true))
            ->sortBy([
                ['date', 'asc'],
                ['all_day', 'desc'],
                ['time', 'asc'],
                ['title', 'asc'],
            ])
            ->values();

        return Inertia::render('calendar/index', [
            'events' => $filteredEvents,
            'counts' => $counts,
            'filters' => [
                'preset' => $resolvedPreset,
                'sources' => $activeSources,
                'search' => $search,
            ],
        ]);
    }

    public function store(StoreCalendarEventRequest $request): RedirectResponse
    {
        CalendarEvent::query()->create([
            ...$request->validated(),
            'all_day' => $request->boolean('all_day'),
            'created_by' => $request->user()?->id,
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Event kalender berhasil ditambahkan.',
        ]);

        return back(fallback: route('calendar.index'));
    }

    public function update(UpdateCalendarEventRequest $request, CalendarEvent $calendarEvent): RedirectResponse
    {
        $calendarEvent->update([
            ...$request->validated(),
            'all_day' => $request->boolean('all_day'),
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Event kalender berhasil diperbarui.',
        ]);

        return back(fallback: route('calendar.index'));
    }

    public function destroy(CalendarEvent $calendarEvent): RedirectResponse
    {
        $calendarEvent->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Event kalender dihapus.',
        ]);

        return back(fallback: route('calendar.index'));
    }

    /**
     * @return list<string>
     */
    private function resolveActiveSources(string $preset, string $sourcesParam): array
    {
        if ($sourcesParam !== '') {
            $parsed = array_values(array_intersect(
                self::ALL_SOURCES,
                array_map('trim', explode(',', $sourcesParam)),
            ));

            if ($parsed !== []) {
                return $parsed;
            }
        }

        if ($preset !== '' && isset(self::PRESETS[$preset])) {
            return self::PRESETS[$preset];
        }

        return self::ALL_SOURCES;
    }

    /**
     * @param  list<string>  $activeSources
     */
    private function resolvePresetName(array $activeSources): string
    {
        foreach (self::PRESETS as $name => $presetSources) {
            if (count($activeSources) === count($presetSources) && array_diff($activeSources, $presetSources) === []) {
                return $name;
            }
        }

        return 'custom';
    }
}
