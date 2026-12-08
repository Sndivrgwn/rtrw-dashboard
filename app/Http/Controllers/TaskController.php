<?php

namespace App\Http\Controllers;

use App\Http\Requests\Task\StoreTaskRequest;
use App\Http\Requests\Task\UpdateTaskRequest;
use App\Http\Requests\Task\UpdateTaskStatusRequest;
use App\Models\Task;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class TaskController extends Controller
{
    public function store(StoreTaskRequest $request): RedirectResponse
    {
        Task::query()->create($request->validated());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Task baru berhasil ditambahkan.',
        ]);

        return back();
    }

    public function update(UpdateTaskRequest $request, Task $task): RedirectResponse
    {
        $task->update($request->validated());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Task berhasil diperbarui.',
        ]);

        return back();
    }

    public function updateStatus(UpdateTaskStatusRequest $request, Task $task): RedirectResponse
    {
        $task->update([
            'status' => $request->validated('status'),
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Status task diperbarui.',
        ]);

        return back();
    }

    public function destroy(Task $task): RedirectResponse
    {
        $task->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Task dihapus.',
        ]);

        return back();
    }
}
