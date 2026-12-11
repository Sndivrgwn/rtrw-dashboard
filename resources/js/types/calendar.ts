export type CalendarSource =
    | 'ig_post'
    | 'blog_post'
    | 'project'
    | 'task'
    | 'manual';

export type CalendarPreset =
    | 'all'
    | 'content'
    | 'projects'
    | 'ig'
    | 'blog'
    | 'manual'
    | 'custom';

export type CalendarEventCategory =
    | 'general'
    | 'meeting'
    | 'milestone'
    | 'launch';

export type CalendarItem = {
    id: string;
    source: CalendarSource;
    source_id: number;
    title: string;
    date: string;
    time: string | null;
    starts_at: string;
    ends_at: string | null;
    all_day: boolean;
    status: string;
    status_label: string;
    badge_label: string;
    subtitle: string;
    description: string | null;
    location: string | null;
    category: CalendarEventCategory | null;
    meta: Record<string, string | number | null | undefined>;
    url: string | null;
    editable: boolean;
};

export type CalendarCounts = Record<CalendarSource, number>;

export type CalendarFilters = {
    preset: CalendarPreset;
    sources: CalendarSource[];
    search: string;
};

export const CALENDAR_SOURCE_ORDER: CalendarSource[] = [
    'ig_post',
    'blog_post',
    'project',
    'task',
    'manual',
];

export const CALENDAR_SOURCE_LABELS: Record<CalendarSource, string> = {
    ig_post: 'IG Post',
    blog_post: 'Blog',
    project: 'Proyek',
    task: 'Task',
    manual: 'Event Manual',
};

export const CALENDAR_SOURCE_DOT_CLASSES: Record<CalendarSource, string> = {
    ig_post: 'bg-indigo-500',
    blog_post: 'bg-emerald-500',
    project: 'bg-amber-500',
    task: 'bg-sky-500',
    manual: 'bg-rose-500',
};

export const CALENDAR_SOURCE_CHIP_CLASSES: Record<CalendarSource, string> = {
    ig_post:
        'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200/80 dark:bg-indigo-950/60 dark:text-indigo-300 dark:ring-indigo-800/70',
    blog_post:
        'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800/70',
    project:
        'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800/70',
    task: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200/80 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-800/70',
    manual: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200/80 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-800/70',
};

export const CALENDAR_EVENT_CATEGORY_LABELS: Record<
    CalendarEventCategory,
    string
> = {
    general: 'Agenda Umum',
    meeting: 'Meeting',
    milestone: 'Milestone',
    launch: 'Rilis / Launch',
};

export const CALENDAR_PRESET_OPTIONS: Array<{
    key: Exclude<CalendarPreset, 'custom'>;
    label: string;
    sources: CalendarSource[];
}> = [
    {
        key: 'all',
        label: 'Semua',
        sources: ['ig_post', 'blog_post', 'project', 'task', 'manual'],
    },
    {
        key: 'content',
        label: 'Konten Saja',
        sources: ['ig_post', 'blog_post'],
    },
    {
        key: 'projects',
        label: 'Proyek & Task',
        sources: ['project', 'task'],
    },
    {
        key: 'manual',
        label: 'Event Manual',
        sources: ['manual'],
    },
];
