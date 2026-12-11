import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    Calendar,
    Check,
    Clock,
    Eye,
    FileText,
    Pencil,
    Share2,
    Tag,
} from 'lucide-react';
import { useState } from 'react';
import AppLogo from '@/components/app-logo';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useInitials } from '@/hooks/use-initials';
import { dashboard, home, login } from '@/routes';
import { index as blogIndex, show as blogShow } from '@/routes/blog';
import { edit as postsEdit } from '@/routes/dashboard/posts';
import type { PostItem } from '@/types/post';

type Props = {
    post: PostItem;
    relatedPosts: PostItem[];
    isPreview: boolean;
};

function formatDate(iso: string | null): string {
    if (!iso) {
        return 'Belum dipublikasikan';
    }
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
        return '';
    }
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(date);
}

function estimateReadingMinutes(html: string): number {
    const plain = html.replace(/<[^>]+>/g, ' ').trim();
    const words = plain ? plain.split(/\s+/).length : 0;
    return Math.max(1, Math.ceil(words / 200));
}

export default function BlogShow({ post, relatedPosts, isPreview }: Props) {
    const { auth, name } = usePage().props;
    const getInitials = useInitials();
    const [copied, setCopied] = useState(false);

    const appName = typeof name === 'string' && name ? name : 'RTRw Studio';
    const metaTitle = post.meta_title?.trim() || `${post.title} — ${appName}`;
    const metaDescription =
        post.meta_description?.trim() ||
        post.excerpt?.trim() ||
        post.content.replace(/<[^>]+>/g, ' ').trim().slice(0, 160);

    const handleShare = async () => {
        if (typeof window === 'undefined') {
            return;
        }
        try {
            await navigator.clipboard.writeText(window.location.href);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Clipboard API not available
        }
    };

    return (
        <>
            <Head title={metaTitle}>
                <meta
                    head-key="description"
                    name="description"
                    content={metaDescription}
                />
                <meta head-key="og:title" property="og:title" content={metaTitle} />
                <meta
                    head-key="og:description"
                    property="og:description"
                    content={metaDescription}
                />
                <meta head-key="og:type" property="og:type" content="article" />
                {post.thumbnail_url && !post.thumbnail_url.startsWith('data:') && (
                    <meta
                        head-key="og:image"
                        property="og:image"
                        content={post.thumbnail_url}
                    />
                )}
                <meta
                    head-key="twitter:card"
                    name="twitter:card"
                    content="summary_large_image"
                />
                <meta
                    head-key="twitter:title"
                    name="twitter:title"
                    content={metaTitle}
                />
                <meta
                    head-key="twitter:description"
                    name="twitter:description"
                    content={metaDescription}
                />
            </Head>

            <div className="flex min-h-svh flex-col bg-background text-foreground">
                {/* Preview Banner for Draft Articles */}
                {isPreview && (
                    <div className="border-b border-amber-300 bg-amber-50 px-4 py-2.5 text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200">
                        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 text-xs font-medium">
                            <span className="inline-flex items-center gap-1.5">
                                <Eye className="size-4" />
                                Mode Preview — Artikel ini masih berstatus{' '}
                                <strong>DRAFT</strong> dan belum terlihat oleh
                                pengunjung publik.
                            </span>
                            {auth.user && (
                                <Link
                                    href={postsEdit(post.id)}
                                    className="inline-flex items-center gap-1 rounded-md bg-amber-900/10 px-2.5 py-1 font-semibold hover:bg-amber-900/20 dark:bg-amber-200/10"
                                >
                                    <Pencil className="size-3.5" />
                                    Kembali ke Editor
                                </Link>
                            )}
                        </div>
                    </div>
                )}

                {/* Public Navbar */}
                <header className="sticky top-0 z-20 border-b border-border bg-card/90 backdrop-blur-md">
                    <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
                        <div className="flex items-center gap-6">
                            <Link href={home()} className="flex items-center">
                                <AppLogo />
                            </Link>
                            <nav className="hidden items-center gap-1 sm:flex">
                                <Link
                                    href={home()}
                                    className="rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                                >
                                    Beranda
                                </Link>
                                <Link
                                    href={blogIndex()}
                                    className="rounded-lg bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary"
                                >
                                    Blog &amp; Berita
                                </Link>
                            </nav>
                        </div>

                        <div className="flex items-center gap-2">
                            {auth.user && (
                                <Button
                                    asChild
                                    variant="outline"
                                    size="sm"
                                    className="rounded-lg"
                                >
                                    <Link href={postsEdit(post.id)}>
                                        <Pencil className="size-3.5" />
                                        Edit
                                    </Link>
                                </Button>
                            )}
                            {auth.user ? (
                                <Button
                                    asChild
                                    size="sm"
                                    className="rounded-lg bg-primary text-primary-foreground hover:bg-[#1D4ED8]"
                                >
                                    <Link href={dashboard()}>
                                        Dashboard
                                        <ArrowRight className="size-4" />
                                    </Link>
                                </Button>
                            ) : (
                                <Button
                                    asChild
                                    size="sm"
                                    variant="outline"
                                    className="rounded-lg"
                                >
                                    <Link href={login()}>Team Sign In</Link>
                                </Button>
                            )}
                        </div>
                    </div>
                </header>

                {/* Article Container */}
                <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
                    <Link
                        href={blogIndex()}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali ke semua artikel
                    </Link>

                    <article className="mt-6">
                        {/* Meta Header */}
                        <header>
                            {post.category && (
                                <Link
                                    href={blogIndex.url({
                                        query: { category: post.category.slug },
                                    })}
                                    className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary/20"
                                >
                                    {post.category.name}
                                </Link>
                            )}

                            <h1 className="mt-4 text-3xl leading-tight font-extrabold tracking-tight text-foreground sm:text-4xl">
                                {post.title}
                            </h1>

                            {post.excerpt && (
                                <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
                                    {post.excerpt}
                                </p>
                            )}

                            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-border py-4">
                                <div className="flex items-center gap-3">
                                    {post.author && (
                                        <>
                                            <Avatar className="size-10 border border-border">
                                                <AvatarImage
                                                    src={
                                                        post.author
                                                            .avatar_path ??
                                                        undefined
                                                    }
                                                    alt={post.author.name}
                                                />
                                                <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                                                    {getInitials(
                                                        post.author.name,
                                                    )}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="text-sm font-semibold text-foreground">
                                                    {post.author.name}
                                                </p>
                                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                                                    <span className="inline-flex items-center gap-1">
                                                        <Calendar className="size-3.5" />
                                                        {formatDate(
                                                            post.published_at ??
                                                                post.created_at,
                                                        )}
                                                    </span>
                                                    <span className="inline-flex items-center gap-1">
                                                        <Clock className="size-3.5" />
                                                        {estimateReadingMinutes(
                                                            post.content,
                                                        )}{' '}
                                                        menit baca
                                                    </span>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </div>

                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={handleShare}
                                    className="rounded-lg text-xs"
                                >
                                    {copied ? (
                                        <>
                                            <Check className="size-3.5 text-emerald-600" />
                                            Link Disalin
                                        </>
                                    ) : (
                                        <>
                                            <Share2 className="size-3.5" />
                                            Bagikan
                                        </>
                                    )}
                                </Button>
                            </div>
                        </header>

                        {/* Featured Thumbnail */}
                        {post.thumbnail_url && (
                            <figure className="mt-8 overflow-hidden rounded-2xl border border-border bg-muted shadow-xs">
                                <img
                                    src={post.thumbnail_url}
                                    alt={post.title}
                                    className="aspect-video w-full object-cover"
                                />
                            </figure>
                        )}

                        {/* Rich Text Body with Tailwind Typography */}
                        <div
                            className="prose prose-slate prose-lg dark:prose-invert mt-8 max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-a:text-primary prose-a:no-underline hover:prose-a:underline prose-img:rounded-xl prose-img:border prose-img:border-border prose-pre:rounded-xl prose-pre:border prose-pre:border-border"
                            dangerouslySetInnerHTML={{ __html: post.content }}
                        />

                        {/* Tags */}
                        {post.tags && post.tags.length > 0 && (
                            <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-border pt-6">
                                <span className="mr-1 text-xs font-medium text-muted-foreground">
                                    Tags:
                                </span>
                                {post.tags.map((tag) => (
                                    <Link
                                        key={tag}
                                        href={blogIndex.url({
                                            query: { tag },
                                        })}
                                        className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                                    >
                                        <Tag className="size-3" />#{tag}
                                    </Link>
                                ))}
                            </div>
                        )}
                    </article>

                    {/* Related Articles */}
                    {relatedPosts.length > 0 && (
                        <section className="mt-14 border-t border-border pt-10">
                            <h2 className="text-lg font-bold tracking-tight text-foreground">
                                Artikel Terkait
                            </h2>
                            <div className="mt-5 grid gap-4 sm:grid-cols-3">
                                {relatedPosts.map((item) => (
                                    <Link
                                        key={item.id}
                                        href={blogShow(item.slug)}
                                        className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-all hover:border-primary/40 hover:shadow-sm"
                                    >
                                        <div className="aspect-video overflow-hidden bg-muted">
                                            {item.thumbnail_url ? (
                                                <img
                                                    src={item.thumbnail_url}
                                                    alt={item.title}
                                                    className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                                                />
                                            ) : (
                                                <div className="flex size-full items-center justify-center bg-gradient-to-br from-primary/10 to-muted">
                                                    <FileText className="size-6 text-primary/40" />
                                                </div>
                                            )}
                                        </div>
                                        <div className="p-3.5">
                                            <h3 className="line-clamp-2 text-sm font-semibold text-foreground group-hover:text-primary">
                                                {item.title}
                                            </h3>
                                            <p className="mt-1.5 text-[11px] text-muted-foreground">
                                                {formatDate(item.published_at)}
                                            </p>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}
                </main>

                {/* Public Footer */}
                <footer className="border-t border-border bg-card py-6">
                    <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-muted-foreground sm:flex-row sm:px-6">
                        <p>
                            &copy; {new Date().getFullYear()} {appName}. All
                            rights reserved.
                        </p>
                        <Link
                            href={blogIndex()}
                            className="hover:text-foreground"
                        >
                            Blog &amp; Berita
                        </Link>
                    </div>
                </footer>
            </div>
        </>
    );
}
