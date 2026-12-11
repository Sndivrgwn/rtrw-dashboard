export type PostStatus = 'DRAFT' | 'PUBLISHED';

export type CategoryItem = {
    id: number;
    name: string;
    slug: string;
    description?: string | null;
    posts_count?: number;
};

export type PostAuthor = {
    id: number;
    name: string;
    email?: string;
    avatar_path?: string | null;
    division?: string | null;
};

export type PostItem = {
    id: number;
    title: string;
    slug: string;
    content: string;
    excerpt: string | null;
    thumbnail_url: string | null;
    status: PostStatus;
    tags: string[] | null;
    category_id: number | null;
    author_id: number;
    meta_title: string | null;
    meta_description: string | null;
    published_at: string | null;
    created_at: string;
    updated_at: string;
    category?: CategoryItem | null;
    author?: PostAuthor | null;
};

export type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

export type PaginatedPosts = {
    data: PostItem[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    prev_page_url: string | null;
    next_page_url: string | null;
    links: PaginationLink[];
};

export function slugifyText(value: string): string {
    return value
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
}
