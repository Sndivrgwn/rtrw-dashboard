import type { IgTeamMember } from '@/types/ig-post';

export type ProjectType = 'game' | 'website';

export type ProjectStatus = 'planning' | 'in_progress' | 'review' | 'completed';

export type TaskStatus = 'todo' | 'doing' | 'done';

export type ProjectTaskSummary = {
    id: number;
    project_id: number;
    assignee_id: number | null;
    status: TaskStatus;
    assignee: IgTeamMember | null;
};

export type ProjectItem = {
    id: number;
    name: string;
    type: ProjectType;
    status: ProjectStatus;
    progress: number;
    external_link: string | null;
    deadline: string | null;
    tasks: ProjectTaskSummary[];
    created_at: string;
    updated_at: string;
};

export type TaskItem = {
    id: number;
    project_id: number;
    assignee_id: number | null;
    title: string;
    status: TaskStatus;
    due_date: string | null;
    project: Pick<ProjectItem, 'id' | 'name' | 'type' | 'status'> | null;
    assignee: IgTeamMember | null;
    created_at: string;
    updated_at: string;
};

export type ProjectFilters = {
    assignee: string;
    project: string;
    task_status: string;
};

export const PROJECT_TYPE_LABELS: Record<ProjectType, string> = {
    game: 'Game Dev',
    website: 'Web Client',
};

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
    planning: 'Planning',
    in_progress: 'In Progress',
    review: 'In Review',
    completed: 'Completed',
};

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
    todo: 'To Do',
    doing: 'Doing',
    done: 'Done',
};
