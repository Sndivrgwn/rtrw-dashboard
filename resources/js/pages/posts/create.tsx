import { Head, setLayoutProps } from '@inertiajs/react';
import { PostForm } from '@/components/posts/post-form';
import { dashboard } from '@/routes';
import { create as postsCreate, index as postsIndex } from '@/routes/dashboard/posts';
import type { BreadcrumbItem } from '@/types';
import type { CategoryItem } from '@/types/post';

type Props = {
    categories: CategoryItem[];
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: dashboard() },
    { title: 'Blog & Berita', href: postsIndex() },
    { title: 'Tulis Artikel', href: postsCreate() },
];

export default function CreatePost({ categories }: Props) {
    setLayoutProps({ breadcrumbs });

    return (
        <>
            <Head title="Tulis Artikel Baru" />
            <PostForm mode="create" categories={categories} />
        </>
    );
}
