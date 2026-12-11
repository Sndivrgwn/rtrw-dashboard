import { Head, setLayoutProps } from '@inertiajs/react';
import { PostForm } from '@/components/posts/post-form';
import { dashboard } from '@/routes';
import { edit as postsEdit, index as postsIndex } from '@/routes/dashboard/posts';
import type { BreadcrumbItem } from '@/types';
import type { CategoryItem, PostItem } from '@/types/post';

type Props = {
    post: PostItem;
    categories: CategoryItem[];
};

export default function EditPost({ post, categories }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Blog & Berita', href: postsIndex() },
        { title: post.title, href: postsEdit(post.id) },
    ];

    setLayoutProps({ breadcrumbs });

    return (
        <>
            <Head title={`Edit: ${post.title}`} />
            <PostForm mode="edit" post={post} categories={categories} />
        </>
    );
}
