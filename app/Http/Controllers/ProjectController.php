<?php

namespace App\Http\Controllers;

use App\Http\Requests\Project\StoreProjectRequest;
use App\Http\Requests\Project\UpdateProjectRequest;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProjectController extends Controller
{
    public function index(Request $request): Response
    {
        $assignee = $request->string('assignee')->toString();
        $projectFilter = $request->string('project')->toString();
        $taskStatus = $request->string('task_status')->toString();

        return Inertia::render('projects/index', [
            'projects' => fn () => Project::query()
                ->with([
                    'tasks:id,project_id,assignee_id,status',
                    'tasks.assignee:id,name,email,role,division,avatar_path',
                ])
                ->orderByRaw('CASE WHEN deadline IS NULL THEN 1 ELSE 0 END')
                ->orderBy('deadline')
                ->latest('id')
                ->get(),
            'tasks' => fn () => Task::query()
                ->with([
                    'project:id,name,type,status',
                    'assignee:id,name,email,role,division,avatar_path',
                ])
                ->when($assignee !== '' && $assignee !== 'all', fn ($query) => $query->where('assignee_id', (int) $assignee))
                ->when($projectFilter !== '' && $projectFilter !== 'all', fn ($query) => $query->where('project_id', (int) $projectFilter))
                ->when($taskStatus !== '' && $taskStatus !== 'all', fn ($query) => $query->where('status', $taskStatus))
                ->orderByRaw("CASE WHEN status = 'done' THEN 1 ELSE 0 END")
                ->orderByRaw('CASE WHEN due_date IS NULL THEN 1 ELSE 0 END')
                ->orderBy('due_date')
                ->latest('id')
                ->get(),
            'teamMembers' => fn () => User::query()
                ->select(['id', 'name', 'email', 'role', 'division', 'avatar_path'])
                ->orderBy('name')
                ->get(),
            'filters' => [
                'assignee' => $assignee !== '' ? $assignee : 'all',
                'project' => $projectFilter !== '' ? $projectFilter : 'all',
                'task_status' => $taskStatus !== '' ? $taskStatus : 'all',
            ],
        ]);
    }

    public function store(StoreProjectRequest $request): RedirectResponse
    {
        Project::query()->create($request->validated());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Proyek baru berhasil ditambahkan.',
        ]);

        return to_route('projects.index');
    }

    public function update(UpdateProjectRequest $request, Project $project): RedirectResponse
    {
        $project->update($request->validated());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Proyek berhasil diperbarui.',
        ]);

        return back();
    }

    public function destroy(Project $project): RedirectResponse
    {
        $project->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Proyek dihapus.',
        ]);

        return to_route('projects.index');
    }
}
