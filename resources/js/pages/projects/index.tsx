import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    Calendar,
    CalendarDays,
    CheckCircle2,
    Circle,
    Clock,
    ExternalLink,
    FolderKanban,
    Gamepad2,
    Globe,
    LayoutList,
    Pencil,
    Plus,
    SquareKanban,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import {
    destroy as destroyTask,
    store as storeTask,
    updateStatus as updateTaskStatus,
} from '@/actions/App/Http/Controllers/TaskController';
import { KanbanBoard } from '@/components/board/kanban-board';
import { ProjectDrawer } from '@/components/projects/project-drawer';
import { StatusBadge } from '@/components/status-badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useInitials } from '@/hooks/use-initials';
import { cn } from '@/lib/utils';
import { index as calendarIndex } from '@/routes/calendar';
import { index as projectsIndex } from '@/routes/projects';
import type { IgTeamMember } from '@/types/ig-post';
import {
    PROJECT_STATUS_LABELS,
    PROJECT_TYPE_LABELS,
    TASK_STATUS_LABELS,
    type ProjectFilters,
    type ProjectItem,
    type ProjectStatus,
    type TaskItem,
    type TaskStatus,
} from '@/types/project';

type Props = {
    projects: ProjectItem[];
    tasks: TaskItem[];
    teamMembers: IgTeamMember[];
    filters: ProjectFilters;
};

function mapProjectStatusToBadge(
    status: ProjectStatus,
): 'draft' | 'scheduled' | 'review' | 'published' {
    switch (status) {
        case 'planning':
            return 'draft';
        case 'in_progress':
            return 'scheduled';
        case 'review':
            return 'review';
        case 'completed':
            return 'published';
    }
}

function getTaskStatusPillClasses(status: TaskStatus): string {
    switch (status) {
        case 'todo':
            return 'bg-status-draft-bg text-status-draft-fg hover:bg-status-draft-bg/85 dark:bg-status-draft-bg dark:hover:bg-status-draft-bg/85';
        case 'doing':
            return 'bg-status-scheduled-bg text-status-scheduled-fg hover:bg-status-scheduled-bg/85 dark:bg-status-scheduled-bg dark:hover:bg-status-scheduled-bg/85';
        case 'done':
            return 'bg-status-published-bg text-status-published-fg hover:bg-status-published-bg/85 dark:bg-status-published-bg dark:hover:bg-status-published-bg/85';
    }
}

function formatDateShort(iso: string | null): string {
    if (!iso) {
        return 'Tanpa tenggat';
    }

    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
        return 'Tanpa tenggat';
    }

    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(date);
}

function isDueSoon(iso: string | null, status: TaskStatus): boolean {
    if (!iso || status === 'done') {
        return false;
    }

    const due = new Date(iso);
    const limit = new Date();
    limit.setDate(limit.getDate() + 3);

    return due <= limit;
}

export default function ProjectsIndex({
    projects,
    tasks,
    teamMembers,
    filters,
}: Props) {
    const getInitials = useInitials();
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [editingProject, setEditingProject] = useState<ProjectItem | null>(
        null,
    );
    const [taskView, setTaskView] = useState<'list' | 'board'>('list');

    const quickTaskForm = useForm({
        title: '',
        project_id: projects[0] ? String(projects[0].id) : '',
        assignee_id: 'none',
        status: 'todo' as TaskStatus,
        due_date: '',
    });

    const applyFilters = (next: Partial<ProjectFilters>) => {
        const merged: ProjectFilters = {
            ...filters,
            ...next,
        };

        const query: Record<string, string> = {};
        if (merged.assignee !== 'all') {
            query.assignee = merged.assignee;
        }
        if (merged.project !== 'all') {
            query.project = merged.project;
        }
        if (merged.task_status !== 'all') {
            query.task_status = merged.task_status;
        }

        router.get(projectsIndex.url({ query }), {}, {
            only: ['tasks', 'filters'],
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const handleQuickAddTask = (event: React.FormEvent) => {
        event.preventDefault();

        if (!quickTaskForm.data.title.trim() || !quickTaskForm.data.project_id) {
            return;
        }

        quickTaskForm.transform((data) => ({
            title: data.title,
            project_id: Number(data.project_id),
            assignee_id:
                data.assignee_id !== 'none' ? Number(data.assignee_id) : null,
            status: data.status,
            due_date: data.due_date || null,
        }));

        quickTaskForm.post(storeTask.url(), {
            preserveScroll: true,
            onSuccess: () => {
                quickTaskForm.setData('title', '');
                quickTaskForm.setData('due_date', '');
            },
        });
    };

    const updateTaskStatusOptimistic = (task: TaskItem, status: TaskStatus) => {
        if (task.status === status) {
            return;
        }

        router
            .optimistic<Props>((currentProps) => ({
                tasks: currentProps.tasks.map((item) =>
                    item.id === task.id ? { ...item, status } : item,
                ),
                projects: currentProps.projects.map((project) =>
                    project.id === task.project_id
                        ? {
                              ...project,
                              tasks: project.tasks.map((t) =>
                                  t.id === task.id ? { ...t, status } : t,
                              ),
                          }
                        : project,
                ),
            }))
            .patch(
                updateTaskStatus.url(task.id),
                { status },
                { only: ['tasks', 'projects'], preserveScroll: true },
            );
    };

    const cycleTaskStatus = (task: TaskItem) => {
        const nextMap: Record<TaskStatus, TaskStatus> = {
            todo: 'doing',
            doing: 'done',
            done: 'todo',
        };

        updateTaskStatusOptimistic(task, nextMap[task.status]);
    };

    const handleChangeTaskStatus = (task: TaskItem, status: TaskStatus) => {
        updateTaskStatusOptimistic(task, status);
    };

    const handleDeleteTask = (task: TaskItem) => {
        router
            .optimistic<Props>((currentProps) => ({
                tasks: currentProps.tasks.filter((item) => item.id !== task.id),
                projects: currentProps.projects.map((project) =>
                    project.id === task.project_id
                        ? {
                              ...project,
                              tasks: project.tasks.filter(
                                  (t) => t.id !== task.id,
                              ),
                          }
                        : project,
                ),
            }))
            .delete(destroyTask.url(task.id), {
                only: ['tasks', 'projects'],
                preserveScroll: true,
            });
    };

    return (
        <>
            <Head title="Projects" />

            <div className="flex flex-col gap-8">
                {/* Page Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground">
                            Projects &amp; Tasks
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Pantau progres proyek Game Dev &amp; Website Klien
                            beserta tugas harian tim RTRw Studio.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            asChild
                            variant="outline"
                            className="h-9 rounded-lg px-3 text-xs font-medium"
                        >
                            <Link
                                href={calendarIndex({
                                    query: { preset: 'projects' },
                                })}
                                prefetch
                            >
                                <CalendarDays className="size-4" />
                                Lihat di Kalender
                            </Link>
                        </Button>
                        <Button
                            type="button"
                            onClick={() => {
                                setEditingProject(null);
                                setDrawerOpen(true);
                            }}
                            className="h-9 rounded-lg bg-primary px-4 text-primary-foreground shadow-xs hover:bg-[#1D4ED8]"
                        >
                            <Plus className="size-4" strokeWidth={2} />
                            New Project
                        </Button>
                    </div>
                </div>

                {/* Direktori Proyek (Card Grid View) */}
                <section className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-semibold text-foreground">
                            Direktori Proyek ({projects.length})
                        </h2>
                    </div>

                    {projects.length === 0 ? (
                        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center shadow-xs">
                            <FolderKanban
                                className="size-8 text-muted-foreground"
                                strokeWidth={1.5}
                            />
                            <h3 className="mt-3 text-sm font-semibold text-foreground">
                                Belum ada proyek terdaftar
                            </h3>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Tambahkan proyek game atau website klien pertama
                                RTRw Studio.
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {projects.map((project) => {
                                const involvedMembers = project.tasks
                                    .map((t) => t.assignee)
                                    .filter(
                                        (
                                            member,
                                            idx,
                                            arr,
                                        ): member is IgTeamMember =>
                                            member !== null &&
                                            arr.findIndex(
                                                (m) => m?.id === member.id,
                                            ) === idx,
                                    );

                                const doneTasks = project.tasks.filter(
                                    (t) => t.status === 'done',
                                ).length;

                                return (
                                    <div
                                        key={project.id}
                                        className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-xs transition-colors hover:border-slate-300 dark:hover:border-slate-600"
                                    >
                                        <div>
                                            <div className="flex items-start justify-between gap-2">
                                                <span className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2 py-1 text-[11px] font-medium text-muted-foreground">
                                                    {project.type === 'game' ? (
                                                        <Gamepad2 className="size-3.5 text-primary" />
                                                    ) : (
                                                        <Globe className="size-3.5 text-sky-600" />
                                                    )}
                                                    {
                                                        PROJECT_TYPE_LABELS[
                                                            project.type
                                                        ]
                                                    }
                                                </span>

                                                <div className="flex items-center gap-1.5">
                                                    <StatusBadge
                                                        status={mapProjectStatusToBadge(
                                                            project.status,
                                                        )}
                                                        label={
                                                            PROJECT_STATUS_LABELS[
                                                                project.status
                                                            ]
                                                        }
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setEditingProject(
                                                                project,
                                                            );
                                                            setDrawerOpen(true);
                                                        }}
                                                        aria-label={`Edit ${project.name}`}
                                                        className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                                                    >
                                                        <Pencil className="size-3.5" />
                                                    </button>
                                                </div>
                                            </div>

                                            <h3 className="mt-3 text-base font-semibold text-foreground">
                                                {project.name}
                                            </h3>

                                            {/* Thin Progress Bar */}
                                            <div className="mt-4 space-y-1.5">
                                                <div className="flex items-center justify-between text-xs">
                                                    <span className="text-muted-foreground">
                                                        Progress ({doneTasks}/
                                                        {project.tasks.length}{' '}
                                                        task)
                                                    </span>
                                                    <span className="font-semibold text-foreground tabular-nums">
                                                        {project.progress}%
                                                    </span>
                                                </div>
                                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                                                    <div
                                                        className="h-full rounded-full bg-primary transition-all"
                                                        style={{
                                                            width: `${project.progress}%`,
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Card Footer */}
                                        <div className="mt-5 flex items-center justify-between border-t border-border pt-3.5">
                                            <div className="flex items-center gap-2">
                                                <div className="flex -space-x-2">
                                                    {involvedMembers.map(
                                                        (member) => (
                                                            <Avatar
                                                                key={member.id}
                                                                className="size-7 border-2 border-card"
                                                                title={
                                                                    member.name
                                                                }
                                                            >
                                                                <AvatarImage
                                                                    src={
                                                                        member.avatar_path ??
                                                                        undefined
                                                                    }
                                                                    alt={
                                                                        member.name
                                                                    }
                                                                />
                                                                <AvatarFallback className="bg-primary/10 text-[10px] font-semibold text-primary">
                                                                    {getInitials(
                                                                        member.name,
                                                                    )}
                                                                </AvatarFallback>
                                                            </Avatar>
                                                        ),
                                                    )}
                                                </div>
                                                {project.deadline && (
                                                    <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground tabular-nums">
                                                        <Calendar className="size-3" />
                                                        {formatDateShort(
                                                            project.deadline,
                                                        )}
                                                    </span>
                                                )}
                                            </div>

                                            {project.external_link && (
                                                <a
                                                    href={project.external_link}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                                                >
                                                    Repo / Link
                                                    <ExternalLink className="size-3" />
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* Quick Task List */}
                <section className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
                    <div className="flex flex-col justify-between gap-3 border-b border-border px-5 py-4 lg:flex-row lg:items-center">
                        <div>
                            <h2 className="text-base font-semibold text-foreground">
                                Quick Task List
                            </h2>
                            <p className="text-xs text-muted-foreground">
                                Daftar tugas harian tim terhubung ke proyek
                                aktif
                            </p>
                        </div>

                        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
                            <div className="col-span-2 inline-flex items-center gap-1 rounded-lg border border-border bg-background p-0.5 sm:col-span-1">
                                <button
                                    type="button"
                                    onClick={() => setTaskView('list')}
                                    className={cn(
                                        'inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors sm:flex-none',
                                        taskView === 'list'
                                            ? 'bg-card font-semibold text-foreground shadow-xs'
                                            : 'text-muted-foreground hover:text-foreground',
                                    )}
                                >
                                    <LayoutList className="size-3.5" />
                                    List
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setTaskView('board')}
                                    className={cn(
                                        'inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors sm:flex-none',
                                        taskView === 'board'
                                            ? 'bg-card font-semibold text-foreground shadow-xs'
                                            : 'text-muted-foreground hover:text-foreground',
                                    )}
                                >
                                    <SquareKanban className="size-3.5" />
                                    Board
                                </button>
                            </div>

                            <Select
                                value={filters.assignee}
                                onValueChange={(value) =>
                                    applyFilters({ assignee: value })
                                }
                            >
                                <SelectTrigger className="h-8 w-full rounded-lg bg-background text-xs sm:w-auto sm:min-w-[140px]">
                                    <SelectValue placeholder="PIC: Semua" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        PIC: Semua Tim
                                    </SelectItem>
                                    {teamMembers.map((member) => (
                                        <SelectItem
                                            key={member.id}
                                            value={String(member.id)}
                                        >
                                            {member.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select
                                value={filters.project}
                                onValueChange={(value) =>
                                    applyFilters({ project: value })
                                }
                            >
                                <SelectTrigger className="h-8 w-full rounded-lg bg-background text-xs sm:w-auto sm:min-w-[150px]">
                                    <SelectValue placeholder="Proyek: Semua" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Proyek: Semua
                                    </SelectItem>
                                    {projects.map((project) => (
                                        <SelectItem
                                            key={project.id}
                                            value={String(project.id)}
                                        >
                                            {project.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select
                                value={filters.task_status}
                                onValueChange={(value) =>
                                    applyFilters({ task_status: value })
                                }
                            >
                                <SelectTrigger className="col-span-2 h-8 w-full rounded-lg bg-background text-xs sm:col-span-1 sm:w-auto sm:min-w-[125px]">
                                    <SelectValue placeholder="Status: Semua" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Status: Semua
                                    </SelectItem>
                                    {(
                                        Object.keys(
                                            TASK_STATUS_LABELS,
                                        ) as TaskStatus[]
                                    ).map((key) => (
                                        <SelectItem key={key} value={key}>
                                            {TASK_STATUS_LABELS[key]}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Inline Quick-Add Task Bar */}
                    {projects.length > 0 && (
                        <form
                            onSubmit={handleQuickAddTask}
                            className="flex flex-col gap-2.5 border-b border-border bg-muted/30 px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center"
                        >
                            <Input
                                value={quickTaskForm.data.title}
                                onChange={(e) =>
                                    quickTaskForm.setData(
                                        'title',
                                        e.target.value,
                                    )
                                }
                                placeholder="Tambah tugas cepat... (contoh: Fix collider map level 3)"
                                className="h-9 flex-1 rounded-lg bg-card text-xs"
                                required
                            />

                            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
                                <Select
                                    value={quickTaskForm.data.project_id}
                                    onValueChange={(value) =>
                                        quickTaskForm.setData(
                                            'project_id',
                                            value,
                                        )
                                    }
                                >
                                    <SelectTrigger className="h-9 w-full rounded-lg bg-card text-xs sm:w-44">
                                        <SelectValue placeholder="Pilih Proyek" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {projects.map((project) => (
                                            <SelectItem
                                                key={project.id}
                                                value={String(project.id)}
                                            >
                                                {project.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                <Select
                                    value={quickTaskForm.data.assignee_id}
                                    onValueChange={(value) =>
                                        quickTaskForm.setData(
                                            'assignee_id',
                                            value,
                                        )
                                    }
                                >
                                    <SelectTrigger className="h-9 w-full rounded-lg bg-card text-xs sm:w-36">
                                        <SelectValue placeholder="Assignee" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">
                                            Unassigned
                                        </SelectItem>
                                        {teamMembers.map((member) => (
                                            <SelectItem
                                                key={member.id}
                                                value={String(member.id)}
                                            >
                                                {member.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                <Input
                                    type="date"
                                    value={quickTaskForm.data.due_date}
                                    onChange={(e) =>
                                        quickTaskForm.setData(
                                            'due_date',
                                            e.target.value,
                                        )
                                    }
                                    className="h-9 w-full rounded-lg bg-card text-xs sm:w-36"
                                />

                                <Button
                                    type="submit"
                                    size="sm"
                                    disabled={quickTaskForm.processing}
                                    className="h-9 w-full rounded-lg bg-primary px-3.5 text-xs text-primary-foreground hover:bg-[#1D4ED8] sm:w-auto"
                                >
                                    <Plus className="size-3.5" />
                                    Add Task
                                </Button>
                            </div>
                        </form>
                    )}

                    {/* Task List or Kanban Board */}
                    {tasks.length === 0 ? (
                        <div className="px-6 py-12 text-center text-sm text-muted-foreground">
                            Tidak ada tugas yang cocok dengan filter saat ini.
                        </div>
                    ) : taskView === 'board' ? (
                        <div className="p-4 sm:p-5">
                            <KanbanBoard
                                columns={(
                                    ['todo', 'doing', 'done'] as TaskStatus[]
                                ).map((status) => ({
                                    id: status,
                                    header: (
                                        <span
                                            className={cn(
                                                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
                                                getTaskStatusPillClasses(
                                                    status,
                                                ),
                                            )}
                                        >
                                            <span className="size-1.5 rounded-full bg-current opacity-80" />
                                            {TASK_STATUS_LABELS[status]}
                                        </span>
                                    ),
                                }))}
                                items={tasks}
                                getItemId={(task) => task.id}
                                getItemStatus={(task) => task.status}
                                onMoveItem={(task, targetStatus) =>
                                    updateTaskStatusOptimistic(
                                        task,
                                        targetStatus,
                                    )
                                }
                                emptyText="Tidak ada tugas di kolom ini"
                                gridClassName="md:grid-cols-3"
                                renderCard={(task) => {
                                    const urgent = isDueSoon(
                                        task.due_date,
                                        task.status,
                                    );

                                    return (
                                        <div className="flex flex-col gap-2.5">
                                            <div className="flex items-start justify-between gap-2">
                                                {task.project ? (
                                                    <span className="inline-flex max-w-[180px] truncate rounded-md bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                                                        {task.project.name}
                                                    </span>
                                                ) : (
                                                    <span />
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDeleteTask(task);
                                                    }}
                                                    aria-label="Hapus task"
                                                    className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                                                >
                                                    <Trash2 className="size-3.5" />
                                                </button>
                                            </div>

                                            <p
                                                className={cn(
                                                    'text-xs leading-snug font-semibold text-foreground',
                                                    task.status === 'done' &&
                                                        'text-muted-foreground line-through',
                                                )}
                                            >
                                                {task.title}
                                            </p>

                                            <div className="flex items-center justify-between gap-2 pt-1 text-[11px] text-muted-foreground">
                                                <span
                                                    className={cn(
                                                        'inline-flex items-center gap-1 tabular-nums',
                                                        urgent &&
                                                            'font-medium text-amber-600 dark:text-amber-400',
                                                    )}
                                                >
                                                    <Calendar className="size-3" />
                                                    {formatDateShort(
                                                        task.due_date,
                                                    )}
                                                </span>

                                                {task.assignee && (
                                                    <Avatar
                                                        className="size-6 border border-border"
                                                        title={
                                                            task.assignee.name
                                                        }
                                                    >
                                                        <AvatarImage
                                                            src={
                                                                task.assignee
                                                                    .avatar_path ??
                                                                undefined
                                                            }
                                                            alt={
                                                                task.assignee
                                                                    .name
                                                            }
                                                        />
                                                        <AvatarFallback className="bg-primary/10 text-[9px] font-semibold text-primary">
                                                            {getInitials(
                                                                task.assignee
                                                                    .name,
                                                            )}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                )}
                                            </div>
                                        </div>
                                    );
                                }}
                            />
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {tasks.map((task) => {
                                const urgent = isDueSoon(
                                    task.due_date,
                                    task.status,
                                );

                                return (
                                    <div
                                        key={task.id}
                                        className="flex flex-col justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-muted/35 sm:flex-row sm:items-center"
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    cycleTaskStatus(task)
                                                }
                                                aria-label="Ubah status task"
                                                className="shrink-0 text-muted-foreground transition-colors hover:text-primary"
                                            >
                                                {task.status === 'done' ? (
                                                    <CheckCircle2 className="size-5 text-status-published-fg" />
                                                ) : task.status === 'doing' ? (
                                                    <Clock className="size-5 text-primary" />
                                                ) : (
                                                    <Circle className="size-5" />
                                                )}
                                            </button>

                                            <div className="min-w-0">
                                                <p
                                                    className={cn(
                                                        'truncate text-sm font-medium text-foreground',
                                                        task.status ===
                                                            'done' &&
                                                            'text-muted-foreground line-through',
                                                    )}
                                                >
                                                    {task.title}
                                                </p>
                                                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                                    {task.project && (
                                                        <span>
                                                            {task.project.name}
                                                        </span>
                                                    )}
                                                    {task.due_date && (
                                                        <>
                                                            <span>·</span>
                                                            <span
                                                                className={cn(
                                                                    'tabular-nums',
                                                                    urgent &&
                                                                        'font-medium text-amber-600 dark:text-amber-400',
                                                                )}
                                                            >
                                                                Due{' '}
                                                                {formatDateShort(
                                                                    task.due_date,
                                                                )}
                                                            </span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-end gap-2.5">
                                            {task.assignee && (
                                                <div className="flex items-center gap-1.5">
                                                    <Avatar className="size-6 border border-border">
                                                        <AvatarImage
                                                            src={
                                                                task.assignee
                                                                    .avatar_path ??
                                                                undefined
                                                            }
                                                            alt={
                                                                task.assignee
                                                                    .name
                                                            }
                                                        />
                                                        <AvatarFallback className="bg-primary/10 text-[9px] font-semibold text-primary">
                                                            {getInitials(
                                                                task.assignee
                                                                    .name,
                                                            )}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <span className="hidden text-xs text-muted-foreground md:inline">
                                                        {task.assignee.name}
                                                    </span>
                                                </div>
                                            )}

                                            <Select
                                                value={task.status}
                                                onValueChange={(value) =>
                                                    handleChangeTaskStatus(
                                                        task,
                                                        value as TaskStatus,
                                                    )
                                                }
                                            >
                                                <SelectTrigger
                                                    size="sm"
                                                    className={cn(
                                                        'h-7! w-auto cursor-pointer gap-1.5 rounded-full border-0 px-2.5 py-0 text-xs font-medium shadow-none [&_svg]:size-3.5 [&_svg]:text-current [&_svg]:opacity-75',
                                                        getTaskStatusPillClasses(
                                                            task.status,
                                                        ),
                                                    )}
                                                >
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <span className="size-1.5 rounded-full bg-current opacity-80" />
                                                        {
                                                            TASK_STATUS_LABELS[
                                                                task.status
                                                            ]
                                                        }
                                                    </span>
                                                </SelectTrigger>
                                                <SelectContent align="end">
                                                    {(
                                                        Object.keys(
                                                            TASK_STATUS_LABELS,
                                                        ) as TaskStatus[]
                                                    ).map((key) => (
                                                        <SelectItem
                                                            key={key}
                                                            value={key}
                                                        >
                                                            {
                                                                TASK_STATUS_LABELS[
                                                                    key
                                                                ]
                                                            }
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>

                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="size-7 text-muted-foreground hover:text-destructive"
                                                aria-label="Hapus task"
                                                onClick={() =>
                                                    handleDeleteTask(task)
                                                }
                                            >
                                                <Trash2 className="size-3.5" />
                                            </Button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>

            <ProjectDrawer
                open={drawerOpen}
                onOpenChange={setDrawerOpen}
                project={editingProject}
            />
        </>
    );
}

ProjectsIndex.layout = {
    breadcrumbs: [
        {
            title: 'Projects',
            href: projectsIndex(),
        },
    ],
};
