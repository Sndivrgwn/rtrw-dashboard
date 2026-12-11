import { Head, Link, router, setLayoutProps, useForm } from '@inertiajs/react';
import {
    CalendarDays,
    ExternalLink,
    Eye,
    FileText,
    FolderPlus,
    Globe,
    ImageIcon,
    Loader2,
    Pencil,
    Plus,
    Search,
    Trash2,
    X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import InputError from '@/components/input-error';
import { StatusBadge } from '@/components/status-badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useInitials } from '@/hooks/use-initials';
import { dashboard } from '@/routes';
import { index as blogIndex, show as blogShow } from '@/routes/blog';
import { index as calendarIndex } from '@/routes/calendar';
import {
    destroy as destroyCategory,
    store as storeCategory,
} from '@/routes/dashboard/categories';
import {
    create as postsCreate,
    destroy as destroyPost,
    edit as postsEdit,
    index as postsIndex,
} from '@/routes/dashboard/posts';
import type { BreadcrumbItem } from '@/types';
import type { CategoryItem, PaginatedPosts, PostItem } from '@/types/post';

type Props = {
    posts: PaginatedPosts;
    categories: CategoryItem[];
    stats: {
        total: number;
        published: number;
        draft: number;
    };
    filters: {
        search: string;
        status: string;
        category: string;
    };
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: dashboard() },
    { title: 'Blog & Berita', href: postsIndex() },
];

function formatDate(iso: string | null): string {
    if (!iso) {
        return '—';
    }
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
        return '—';
    }
    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(date);
}

export default function PostsIndex({
    posts,
    categories,
    stats,
    filters,
}: Props) {
    const getInitials = useInitials();
    setLayoutProps({ breadcrumbs });
    const [search, setSearch] = useState(filters.search);
    const [deleteTarget, setDeleteTarget] = useState<PostItem | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [categoryModalOpen, setCategoryModalOpen] = useState(false);

    const categoryForm = useForm({
        name: '',
        description: '',
    });

    useEffect(() => {
        setSearch(filters.search);
    }, [filters.search]);

    const applyFilters = (next: {
        search?: string;
        status?: string;
        category?: string;
    }) => {
        const merged = {
            search: next.search ?? search,
            status: next.status ?? filters.status,
            category: next.category ?? filters.category,
        };

        const query: Record<string, string> = {};
        if (merged.search.trim() !== '') {
            query.search = merged.search.trim();
        }
        if (merged.status !== 'all') {
            query.status = merged.status;
        }
        if (merged.category !== 'all') {
            query.category = merged.category;
        }

        router.get(postsIndex.url(), query, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const handleConfirmDelete = () => {
        if (!deleteTarget) {
            return;
        }
        setDeleting(true);
        router.delete(destroyPost.url(deleteTarget.id), {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    const handleAddCategory = (e: React.FormEvent) => {
        e.preventDefault();
        categoryForm.post(storeCategory.url(), {
            preserveScroll: true,
            onSuccess: () => categoryForm.reset(),
        });
    };

    const hasActiveFilters =
        filters.search !== '' ||
        filters.status !== 'all' ||
        filters.category !== 'all';

    return (
        <>
            <Head title="Manajemen Blog & Berita" />

            <div className="flex flex-col gap-6">
                {/* Page Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground">
                            Blog &amp; Berita
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Kelola artikel, berita studio, kategori, dan
                            pengaturan SEO untuk halaman publik.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="h-9 rounded-lg"
                        >
                            <a
                                href={blogIndex.url()}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <Globe className="size-4" />
                                Lihat Blog Publik
                                <ExternalLink className="size-3 opacity-60" />
                            </a>
                        </Button>
                        <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="h-9 rounded-lg"
                        >
                            <Link
                                href={calendarIndex({
                                    query: { preset: 'blog' },
                                })}
                                prefetch
                            >
                                <CalendarDays className="size-4" />
                                Kalender
                            </Link>
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setCategoryModalOpen(true)}
                            className="h-9 rounded-lg"
                        >
                            <FolderPlus className="size-4" />
                            Kategori ({categories.length})
                        </Button>
                        <Button
                            asChild
                            size="sm"
                            className="h-9 rounded-lg bg-primary text-primary-foreground shadow-xs hover:bg-[#1D4ED8]"
                        >
                            <Link href={postsCreate()} prefetch>
                                <Plus className="size-4" />
                                Tulis Artikel
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* KPI Summary Cards */}
                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-xl border border-border bg-card p-5 shadow-xs">
                        <p className="text-xs font-medium text-muted-foreground">
                            Total Artikel
                        </p>
                        <p className="mt-2 text-2xl font-bold tracking-tight text-foreground">
                            {stats.total}
                        </p>
                    </div>
                    <div className="rounded-xl border border-border bg-card p-5 shadow-xs">
                        <p className="text-xs font-medium text-muted-foreground">
                            Published
                        </p>
                        <p className="mt-2 text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
                            {stats.published}
                        </p>
                    </div>
                    <div className="rounded-xl border border-border bg-card p-5 shadow-xs">
                        <p className="text-xs font-medium text-muted-foreground">
                            Draft
                        </p>
                        <p className="mt-2 text-2xl font-bold tracking-tight text-amber-600 dark:text-amber-400">
                            {stats.draft}
                        </p>
                    </div>
                </div>

                {/* Search & Filter Toolbar */}
                <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-xs md:flex-row md:items-center">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            applyFilters({ search });
                        }}
                        className="relative flex-1"
                    >
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari judul, slug, atau ringkasan artikel..."
                            className="h-9 pl-9 pr-9"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearch('');
                                    applyFilters({ search: '' });
                                }}
                                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                aria-label="Hapus pencarian"
                            >
                                <X className="size-4" />
                            </button>
                        )}
                    </form>

                    <div className="flex flex-wrap items-center gap-2">
                        <Select
                            value={filters.status}
                            onValueChange={(val) =>
                                applyFilters({ status: val })
                            }
                        >
                            <SelectTrigger className="h-9 w-36">
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">
                                    Semua Status
                                </SelectItem>
                                <SelectItem value="PUBLISHED">
                                    Published
                                </SelectItem>
                                <SelectItem value="DRAFT">Draft</SelectItem>
                            </SelectContent>
                        </Select>

                        <Select
                            value={filters.category}
                            onValueChange={(val) =>
                                applyFilters({ category: val })
                            }
                        >
                            <SelectTrigger className="h-9 w-44">
                                <SelectValue placeholder="Kategori" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">
                                    Semua Kategori
                                </SelectItem>
                                {categories.map((cat) => (
                                    <SelectItem
                                        key={cat.id}
                                        value={String(cat.id)}
                                    >
                                        {cat.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        {hasActiveFilters && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="h-9 text-xs text-muted-foreground"
                                onClick={() => {
                                    setSearch('');
                                    router.get(postsIndex.url());
                                }}
                            >
                                Reset
                            </Button>
                        )}
                    </div>
                </div>

                {/* Articles Table */}
                <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
                    {posts.data.length === 0 ? (
                        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                            <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                <FileText className="size-6" />
                            </div>
                            <h3 className="mt-4 text-sm font-semibold text-foreground">
                                Belum ada artikel ditemukan
                            </h3>
                            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                                {hasActiveFilters
                                    ? 'Coba ubah kata kunci pencarian atau filter kategori/status Anda.'
                                    : 'Mulai tulis artikel pertama Anda untuk ditampilkan di halaman blog publik.'}
                            </p>
                            {!hasActiveFilters && (
                                <Button
                                    asChild
                                    size="sm"
                                    className="mt-4 rounded-lg"
                                >
                                    <Link href={postsCreate()}>
                                        <Plus className="size-4" />
                                        Tulis Artikel Pertama
                                    </Link>
                                </Button>
                            )}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-border bg-muted/40 text-xs font-semibold text-muted-foreground uppercase">
                                    <tr>
                                        <th className="px-4 py-3">Artikel</th>
                                        <th className="px-4 py-3">Kategori</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="px-4 py-3">Penulis</th>
                                        <th className="px-4 py-3">Tanggal</th>
                                        <th className="px-4 py-3 text-right">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {posts.data.map((post) => (
                                        <tr
                                            key={post.id}
                                            className="transition-colors hover:bg-muted/30"
                                        >
                                            <td className="px-4 py-3.5">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted">
                                                        {post.thumbnail_url ? (
                                                            <img
                                                                src={
                                                                    post.thumbnail_url
                                                                }
                                                                alt={post.title}
                                                                className="size-full object-cover"
                                                            />
                                                        ) : (
                                                            <ImageIcon className="size-4 text-muted-foreground" />
                                                        )}
                                                    </div>
                                                    <div className="min-w-0 max-w-md">
                                                        <Link
                                                            href={postsEdit(
                                                                post.id,
                                                            )}
                                                            className="line-clamp-1 font-semibold text-foreground hover:text-primary"
                                                        >
                                                            {post.title}
                                                        </Link>
                                                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                                            /blog/{post.slug}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5 whitespace-nowrap">
                                                {post.category ? (
                                                    <span className="inline-flex rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-foreground">
                                                        {post.category.name}
                                                    </span>
                                                ) : (
                                                    <span className="text-xs text-muted-foreground">
                                                        —
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3.5 whitespace-nowrap">
                                                <StatusBadge
                                                    status={
                                                        post.status ===
                                                        'PUBLISHED'
                                                            ? 'published'
                                                            : 'draft'
                                                    }
                                                    label={
                                                        post.status ===
                                                        'PUBLISHED'
                                                            ? 'Published'
                                                            : 'Draft'
                                                    }
                                                />
                                            </td>
                                            <td className="px-4 py-3.5 whitespace-nowrap">
                                                {post.author ? (
                                                    <div className="flex items-center gap-2">
                                                        <Avatar className="size-6 border border-border">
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
                                                        <span className="text-xs text-foreground">
                                                            {post.author.name}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-muted-foreground">
                                                        —
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3.5 text-xs whitespace-nowrap text-muted-foreground">
                                                {post.status === 'PUBLISHED'
                                                    ? formatDate(
                                                          post.published_at ??
                                                              post.updated_at,
                                                      )
                                                    : formatDate(
                                                          post.updated_at,
                                                      )}
                                            </td>
                                            <td className="px-4 py-3.5 text-right whitespace-nowrap">
                                                <div className="inline-flex items-center justify-end gap-1">
                                                    <Button
                                                        asChild
                                                        variant="ghost"
                                                        size="icon"
                                                        className="size-8"
                                                        title="Preview Artikel"
                                                    >
                                                        <a
                                                            href={blogShow.url(
                                                                post.slug,
                                                            )}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            aria-label={`Preview ${post.title}`}
                                                        >
                                                            <Eye className="size-4" />
                                                        </a>
                                                    </Button>
                                                    <Button
                                                        asChild
                                                        variant="ghost"
                                                        size="icon"
                                                        className="size-8"
                                                        title="Edit Artikel"
                                                    >
                                                        <Link
                                                            href={postsEdit(
                                                                post.id,
                                                            )}
                                                            aria-label={`Edit ${post.title}`}
                                                        >
                                                            <Pencil className="size-4" />
                                                        </Link>
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        className="size-8 text-muted-foreground hover:text-destructive"
                                                        title="Hapus Artikel"
                                                        onClick={() =>
                                                            setDeleteTarget(
                                                                post,
                                                            )
                                                        }
                                                        aria-label={`Hapus ${post.title}`}
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Pagination Footer */}
                    {posts.last_page > 1 && (
                        <div className="flex flex-col items-center justify-between gap-3 border-t border-border px-4 py-3 sm:flex-row">
                            <p className="text-xs text-muted-foreground">
                                Menampilkan {posts.from ?? 0}–{posts.to ?? 0}{' '}
                                dari {posts.total} artikel
                            </p>
                            <div className="flex items-center gap-1.5">
                                {posts.prev_page_url ? (
                                    <Button
                                        asChild
                                        variant="outline"
                                        size="sm"
                                        className="h-8 text-xs"
                                    >
                                        <Link
                                            href={posts.prev_page_url}
                                            preserveScroll
                                        >
                                            Sebelumnya
                                        </Link>
                                    </Button>
                                ) : (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled
                                        className="h-8 text-xs"
                                    >
                                        Sebelumnya
                                    </Button>
                                )}
                                <span className="px-2 text-xs font-medium text-muted-foreground">
                                    Hal {posts.current_page} / {posts.last_page}
                                </span>
                                {posts.next_page_url ? (
                                    <Button
                                        asChild
                                        variant="outline"
                                        size="sm"
                                        className="h-8 text-xs"
                                    >
                                        <Link
                                            href={posts.next_page_url}
                                            preserveScroll
                                        >
                                            Berikutnya
                                        </Link>
                                    </Button>
                                ) : (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled
                                        className="h-8 text-xs"
                                    >
                                        Berikutnya
                                    </Button>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Delete Confirmation Dialog */}
            <Dialog
                open={deleteTarget !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setDeleteTarget(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Hapus Artikel?</DialogTitle>
                        <DialogDescription>
                            Artikel{' '}
                            <span className="font-semibold text-foreground">
                                &ldquo;{deleteTarget?.title}&rdquo;
                            </span>{' '}
                            akan dihapus secara permanen dan tidak dapat
                            dikembalikan.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="mt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeleteTarget(null)}
                            disabled={deleting}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={handleConfirmDelete}
                            disabled={deleting}
                        >
                            {deleting && (
                                <Loader2 className="size-4 animate-spin" />
                            )}
                            Ya, Hapus Artikel
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Manage Categories Dialog */}
            <Dialog
                open={categoryModalOpen}
                onOpenChange={setCategoryModalOpen}
            >
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Kelola Kategori Blog</DialogTitle>
                        <DialogDescription>
                            Tambahkan atau hapus kategori untuk mengelompokkan
                            artikel blog Anda.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleAddCategory} className="space-y-3">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="cat-name">Nama Kategori</Label>
                                <Input
                                    id="cat-name"
                                    value={categoryForm.data.name}
                                    onChange={(e) =>
                                        categoryForm.setData(
                                            'name',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Contoh: Devlog"
                                    required
                                />
                                <InputError
                                    message={categoryForm.errors.name}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="cat-desc">
                                    Deskripsi (Opsional)
                                </Label>
                                <Input
                                    id="cat-desc"
                                    value={categoryForm.data.description}
                                    onChange={(e) =>
                                        categoryForm.setData(
                                            'description',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Ringkasan kategori..."
                                />
                            </div>
                        </div>
                        <Button
                            type="submit"
                            size="sm"
                            disabled={categoryForm.processing}
                        >
                            {categoryForm.processing ? (
                                <Loader2 className="size-4 animate-spin" />
                            ) : (
                                <Plus className="size-4" />
                            )}
                            Tambah Kategori
                        </Button>
                    </form>

                    <div className="mt-4 max-h-64 divide-y divide-border overflow-y-auto rounded-lg border border-border">
                        {categories.length === 0 ? (
                            <p className="p-4 text-center text-xs text-muted-foreground">
                                Belum ada kategori.
                            </p>
                        ) : (
                            categories.map((cat) => (
                                <div
                                    key={cat.id}
                                    className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium text-foreground">
                                            {cat.name}{' '}
                                            <span className="text-xs font-normal text-muted-foreground">
                                                ({cat.posts_count ?? 0} artikel)
                                            </span>
                                        </p>
                                        <p className="truncate text-xs text-muted-foreground">
                                            /{cat.slug}
                                        </p>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="size-8 shrink-0 text-muted-foreground hover:text-destructive"
                                        onClick={() =>
                                            router.delete(
                                                destroyCategory.url(cat.id),
                                                { preserveScroll: true },
                                            )
                                        }
                                        aria-label={`Hapus kategori ${cat.name}`}
                                    >
                                        <Trash2 className="size-4" />
                                    </Button>
                                </div>
                            ))
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
