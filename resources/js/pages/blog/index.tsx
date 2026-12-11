import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Calendar,
    Clock,
    FileText,
    Search,
    Tag,
    X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import AppLogo from '@/components/app-logo';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useInitials } from '@/hooks/use-initials';
import { cn } from '@/lib/utils';
import { dashboard, home, login } from '@/routes';
import { index as blogIndex, show as blogShow } from '@/routes/blog';
import type { CategoryItem, PaginatedPosts } from '@/types/post';

type Props = {
    posts: PaginatedPosts;
    categories: CategoryItem[];
    filters: {
        category: string;
        search: string;
        tag: string;
    };
};

function formatDate(iso: string | null): string {
    if (!iso) {
        return '';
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

export default function BlogIndex({ posts, categories, filters }: Props) {
    const { auth, name } = usePage().props;
    const getInitials = useInitials();
    const [search, setSearch] = useState(filters.search);

    useEffect(() => {
        setSearch(filters.search);
    }, [filters.search]);

    const applyFilter = (next: {
        category?: string;
        search?: string;
        tag?: string;
    }) => {
        const merged = {
            category: next.category ?? filters.category,
            search: next.search ?? search,
            tag: next.tag ?? filters.tag,
        };

        const query: Record<string, string> = {};
        if (merged.category && merged.category !== 'all') {
            query.category = merged.category;
        }
        if (merged.search.trim() !== '') {
            query.search = merged.search.trim();
        }
        if (merged.tag.trim() !== '') {
            query.tag = merged.tag.trim();
        }

        router.get(blogIndex.url(), query, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const appName = typeof name === 'string' && name ? name : 'RTRw Studio';

    return (
        <>
            <Head title={`Blog & Berita — ${appName}`}>
                <meta
                    head-key="description"
                    name="description"
                    content={`Baca artikel terbaru, devlog, engineering notes, dan berita resmi dari ${appName}.`}
                />
            </Head>

            <div className="flex min-h-svh flex-col bg-background text-foreground">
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

                        <div>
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

                {/* Hero Section */}
                <section className="border-b border-border bg-card">
                    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
                        <div className="max-w-2xl">
                            <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                                Blog &amp; Berita
                            </span>
                            <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                                Cerita, Devlog &amp; Wawasan dari {appName}
                            </h1>
                            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                                Ikuti perkembangan proyek, artikel teknis
                                pengembangan game &amp; web, serta pengumuman
                                terbaru tim kami.
                            </p>
                        </div>

                        {/* Search & Category Filter Pills */}
                        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() =>
                                        applyFilter({
                                            category: 'all',
                                            tag: '',
                                        })
                                    }
                                    className={cn(
                                        'rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors',
                                        filters.category === 'all'
                                            ? 'bg-primary text-primary-foreground shadow-xs'
                                            : 'border border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground',
                                    )}
                                >
                                    Semua
                                </button>
                                {categories.map((cat) => (
                                    <button
                                        key={cat.id}
                                        type="button"
                                        onClick={() =>
                                            applyFilter({
                                                category: cat.slug,
                                                tag: '',
                                            })
                                        }
                                        className={cn(
                                            'rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors',
                                            filters.category === cat.slug
                                                ? 'bg-primary text-primary-foreground shadow-xs'
                                                : 'border border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground',
                                        )}
                                    >
                                        {cat.name}
                                        {typeof cat.posts_count === 'number' &&
                                            cat.posts_count > 0 && (
                                                <span className="ml-1.5 opacity-75">
                                                    {cat.posts_count}
                                                </span>
                                            )}
                                    </button>
                                ))}
                            </div>

                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    applyFilter({ search });
                                }}
                                className="relative w-full lg:w-72"
                            >
                                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari artikel..."
                                    className="h-9 rounded-full bg-background pl-9 pr-9 text-sm"
                                />
                                {search && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSearch('');
                                            applyFilter({ search: '' });
                                        }}
                                        className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                        aria-label="Hapus pencarian"
                                    >
                                        <X className="size-3.5" />
                                    </button>
                                )}
                            </form>
                        </div>

                        {filters.tag && (
                            <div className="mt-4 flex items-center gap-2">
                                <span className="text-xs text-muted-foreground">
                                    Filter tag:
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                                    <Tag className="size-3" />#{filters.tag}
                                    <button
                                        type="button"
                                        onClick={() => applyFilter({ tag: '' })}
                                        className="ml-0.5 hover:text-destructive"
                                        aria-label="Hapus filter tag"
                                    >
                                        <X className="size-3" />
                                    </button>
                                </span>
                            </div>
                        )}
                    </div>
                </section>

                {/* Articles Grid */}
                <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
                    {posts.data.length === 0 ? (
                        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-20 text-center">
                            <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                <FileText className="size-6" />
                            </div>
                            <h2 className="mt-4 text-base font-semibold text-foreground">
                                Belum ada artikel yang cocok
                            </h2>
                            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                                Coba pilih kategori lain atau reset kata kunci
                                pencarian Anda.
                            </p>
                            {(filters.category !== 'all' ||
                                filters.search !== '' ||
                                filters.tag !== '') && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="mt-4 rounded-lg"
                                    onClick={() => {
                                        setSearch('');
                                        router.get(blogIndex.url());
                                    }}
                                >
                                    Tampilkan Semua Artikel
                                </Button>
                            )}
                        </div>
                    ) : (
                        <>
                            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                                {posts.data.map((post) => (
                                    <article
                                        key={post.id}
                                        className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                                    >
                                        <Link
                                            href={blogShow(post.slug)}
                                            className="block aspect-video overflow-hidden bg-muted"
                                        >
                                            {post.thumbnail_url ? (
                                                <img
                                                    src={post.thumbnail_url}
                                                    alt={post.title}
                                                    className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                                                />
                                            ) : (
                                                <div className="flex size-full items-center justify-center bg-gradient-to-br from-primary/10 via-muted to-primary/5 p-6">
                                                    <FileText className="size-10 text-primary/40" />
                                                </div>
                                            )}
                                        </Link>

                                        <div className="flex flex-1 flex-col p-5">
                                            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                                                {post.category ? (
                                                    <span className="inline-flex rounded-full bg-primary/10 px-2.5 py-0.5 font-medium text-primary">
                                                        {post.category.name}
                                                    </span>
                                                ) : (
                                                    <span />
                                                )}
                                                <span className="inline-flex items-center gap-1">
                                                    <Clock className="size-3.5" />
                                                    {estimateReadingMinutes(
                                                        post.content,
                                                    )}{' '}
                                                    mnt baca
                                                </span>
                                            </div>

                                            <h2 className="mt-3 line-clamp-2 text-lg font-bold tracking-tight text-foreground transition-colors group-hover:text-primary">
                                                <Link
                                                    href={blogShow(post.slug)}
                                                >
                                                    {post.title}
                                                </Link>
                                            </h2>

                                            {post.excerpt && (
                                                <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                                                    {post.excerpt}
                                                </p>
                                            )}

                                            <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                                                {post.author ? (
                                                    <div className="flex items-center gap-2">
                                                        <Avatar className="size-7 border border-border">
                                                            <AvatarImage
                                                                src={
                                                                    post.author
                                                                        .avatar_path ??
                                                                    undefined
                                                                }
                                                                alt={
                                                                    post.author
                                                                        .name
                                                                }
                                                            />
                                                            <AvatarFallback className="bg-primary/10 text-[10px] font-semibold text-primary">
                                                                {getInitials(
                                                                    post.author
                                                                        .name,
                                                                )}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        <span className="text-xs font-medium text-foreground">
                                                            {post.author.name}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span />
                                                )}

                                                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                                                    <Calendar className="size-3.5" />
                                                    {formatDate(
                                                        post.published_at ??
                                                            post.created_at,
                                                    )}
                                                </span>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                            </div>

                            {/* Pagination */}
                            {posts.last_page > 1 && (
                                <div className="mt-10 flex items-center justify-center gap-2">
                                    {posts.prev_page_url ? (
                                        <Button
                                            asChild
                                            variant="outline"
                                            size="sm"
                                            className="rounded-lg"
                                        >
                                            <Link href={posts.prev_page_url}>
                                                Sebelumnya
                                            </Link>
                                        </Button>
                                    ) : (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            disabled
                                            className="rounded-lg"
                                        >
                                            Sebelumnya
                                        </Button>
                                    )}

                                    <span className="px-3 text-xs font-medium text-muted-foreground">
                                        Halaman {posts.current_page} dari{' '}
                                        {posts.last_page}
                                    </span>

                                    {posts.next_page_url ? (
                                        <Button
                                            asChild
                                            variant="outline"
                                            size="sm"
                                            className="rounded-lg"
                                        >
                                            <Link href={posts.next_page_url}>
                                                Berikutnya
                                            </Link>
                                        </Button>
                                    ) : (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            disabled
                                            className="rounded-lg"
                                        >
                                            Berikutnya
                                        </Button>
                                    )}
                                </div>
                            )}
                        </>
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
