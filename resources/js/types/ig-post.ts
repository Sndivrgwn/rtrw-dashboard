import type { User } from '@/types/auth';

export type IgPostFormat = 'single' | 'carousel' | 'reels' | 'story';

export type IgPostPillar = 'devlog' | 'portfolio' | 'education' | 'studio';

export type IgPostStatus =
    | 'idea'
    | 'draft'
    | 'review'
    | 'scheduled'
    | 'published';

export type IgPostMediaItem = {
    id: number;
    ig_post_id: number;
    file_path: string;
    file_name: string;
    sort_order: number;
    url: string;
    created_at: string;
    updated_at: string;
};

export type IgTeamMember = Pick<
    User,
    'id' | 'name' | 'email' | 'role' | 'division' | 'avatar_path'
>;

export type IgPostItem = {
    id: number;
    title: string;
    caption: string | null;
    hashtags: string | null;
    format: IgPostFormat;
    pillar: IgPostPillar;
    status: IgPostStatus;
    scheduled_at: string | null;
    published_at: string | null;
    instagram_url: string | null;
    carousel_data: Record<string, unknown> | null;
    copywriter_id: number | null;
    designer_id: number | null;
    created_by: number;
    copywriter: IgTeamMember | null;
    designer: IgTeamMember | null;
    creator: IgTeamMember | null;
    media: IgPostMediaItem[];
    created_at: string;
    updated_at: string;
};

export type IgSchedulerFilters = {
    pillar: string;
    status: string;
    format: string;
    search: string;
};

export const IG_FORMAT_LABELS: Record<IgPostFormat, string> = {
    single: 'Single',
    carousel: 'Carousel',
    reels: 'Reels',
    story: 'Story',
};

export const IG_PILLAR_LABELS: Record<IgPostPillar, string> = {
    devlog: 'Game Devlog',
    portfolio: 'Web Portfolio',
    education: 'Edukasi / Carousel',
    studio: 'Studio Culture',
};

export const IG_PILLAR_BADGE_CLASSES: Record<IgPostPillar, string> = {
    devlog: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
    portfolio:
        'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
    education:
        'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
    studio: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
};

export const IG_STATUS_LABELS: Record<IgPostStatus, string> = {
    idea: 'Idea',
    draft: 'Drafting',
    review: 'In Review',
    scheduled: 'Scheduled',
    published: 'Published',
};

export const IG_STATUS_ORDER: IgPostStatus[] = [
    'idea',
    'draft',
    'review',
    'scheduled',
    'published',
];
