import { Link, router, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    ExternalLink,
    Eye,
    ImageIcon,
    Loader2,
    Plus,
    RefreshCw,
    Save,
    Send,
    Tag,
    Trash2,
    Upload,
    X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import InputError from '@/components/input-error';
import { RichTextEditor } from '@/components/posts/rich-text-editor';
import { StatusBadge } from '@/components/status-badge';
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
import { show as blogShow } from '@/routes/blog';
import { store as storeCategory } from '@/routes/dashboard/categories';
import {
    index as postsIndex,
    store as storePost,
    update as updatePost,
    uploadImage,
} from '@/routes/dashboard/posts';
import {
    slugifyText,
    type CategoryItem,
    type PostItem,
    type PostStatus,
} from '@/types/post';

type PostFormProps = {
    mode: 'create' | 'edit';
    post?: PostItem;
    categories: CategoryItem[];
};

type PostFormData = {
    title: string;
    slug: string;
    content: string;
    excerpt: string;
    status: PostStatus;
    category_id: string;
    tags: string[];
    thumbnail: File | null;
    thumbnail_url: string;
    remove_thumbnail: boolean;
    meta_title: string;
    meta_description: string;
    published_at: string;
};

function toDateTimeLocal(iso: string | null | undefined): string {
    if (!iso) {
        return '';
    }
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
        return '';
    }
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function PostForm({ mode, post, categories }: PostFormProps) {
    const [slugManuallyEdited, setSlugManuallyEdited] = useState(
        mode === 'edit',
    );
    const [tagInput, setTagInput] = useState('');
    const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(
        post?.thumbnail_url ?? null,
    );
    const [submittingStatus, setSubmittingStatus] = useState<PostStatus | null>(
        null,
    );
    const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
    const thumbnailInputRef = useRef<HTMLInputElement | null>(null);

    const form = useForm<PostFormData>({
        title: post?.title ?? '',
        slug: post?.slug ?? '',
        content: post?.content ?? '',
        excerpt: post?.excerpt ?? '',
        status: post?.status ?? 'DRAFT',
        category_id: post?.category_id ? String(post.category_id) : 'none',
        tags: post?.tags ?? [],
        thumbnail: null,
        thumbnail_url: post?.thumbnail_url ?? '',
        remove_thumbnail: false,
        meta_title: post?.meta_title ?? '',
        meta_description: post?.meta_description ?? '',
        published_at: toDateTimeLocal(post?.published_at),
    });

    const categoryForm = useForm({
        name: '',
        description: '',
    });

    useEffect(() => {
        return () => {
            if (thumbnailPreview?.startsWith('blob:')) {
                URL.revokeObjectURL(thumbnailPreview);
            }
        };
    }, [thumbnailPreview]);

    const handleTitleChange = (value: string) => {
        form.setData('title', value);
        if (!slugManuallyEdited) {
            form.setData('slug', slugifyText(value));
        }
    };

    const handleSlugChange = (value: string) => {
        setSlugManuallyEdited(true);
        form.setData('slug', value);
    };

    const handleResyncSlug = () => {
        setSlugManuallyEdited(false);
        form.setData('slug', slugifyText(form.data.title));
    };

    const handleThumbnailFileChange = (file: File | null) => {
        if (!file) {
            return;
        }
        if (thumbnailPreview?.startsWith('blob:')) {
            URL.revokeObjectURL(thumbnailPreview);
        }
        const previewUrl = URL.createObjectURL(file);
        setThumbnailPreview(previewUrl);
        form.setData((prev) => ({
            ...prev,
            thumbnail: file,
            remove_thumbnail: false,
        }));
    };

    const handleRemoveThumbnail = () => {
        if (thumbnailPreview?.startsWith('blob:')) {
            URL.revokeObjectURL(thumbnailPreview);
        }
        setThumbnailPreview(null);
        if (thumbnailInputRef.current) {
            thumbnailInputRef.current.value = '';
        }
        form.setData((prev) => ({
            ...prev,
            thumbnail: null,
            thumbnail_url: '',
            remove_thumbnail: true,
        }));
    };

    const handleAddTag = (raw: string) => {
        const cleaned = raw
            .split(',')
            .map((t) => t.trim().toLowerCase())
            .filter((t) => t !== '');

        if (cleaned.length === 0) {
            return;
        }

        const merged = Array.from(new Set([...form.data.tags, ...cleaned])).slice(
            0,
            15,
        );
        form.setData('tags', merged);
        setTagInput('');
    };

    const handleRemoveTag = (tagToRemove: string) => {
        form.setData(
            'tags',
            form.data.tags.filter((tag) => tag !== tagToRemove),
        );
    };

    const handleSubmit = (targetStatus: PostStatus) => {
        setSubmittingStatus(targetStatus);

        const payload = {
            ...form.data,
            status: targetStatus,
            category_id:
                form.data.category_id === 'none' ? '' : form.data.category_id,
        };

        if (mode === 'create') {
            form.transform(() => payload);
            form.post(storePost.url(), {
                forceFormData: true,
                onFinish: () => setSubmittingStatus(null),
            });
        } else if (post) {
            form.transform(() => ({
                ...payload,
                _method: 'PUT',
            }));
            form.post(updatePost.url(post.id), {
                forceFormData: true,
                preserveScroll: true,
                onFinish: () => setSubmittingStatus(null),
            });
        }
    };

    const handleCreateCategory = (e: React.FormEvent) => {
        e.preventDefault();
        categoryForm.post(storeCategory.url(), {
            preserveScroll: true,
            onSuccess: () => {
                categoryForm.reset();
                setCategoryDialogOpen(false);
                router.reload({ only: ['categories'] });
            },
        });
    };

    const seoTitlePreview =
        form.data.meta_title.trim() ||
        form.data.title.trim() ||
        'Judul Artikel Anda';
    const seoDescPreview =
        form.data.meta_description.trim() ||
        form.data.excerpt.trim() ||
        'Ringkasan artikel akan tampil di hasil pencarian Google dan kartu pratinjau media sosial.';
    const slugPreview = form.data.slug.trim() || 'slug-artikel-anda';

    return (
        <div className="flex min-w-0 flex-col gap-5 sm:gap-6">
            {/* Header Action Bar */}
            <div className="flex flex-col justify-between gap-4 border-b border-border pb-4 sm:pb-5 lg:flex-row lg:items-center">
                <div className="flex min-w-0 items-start gap-3 sm:items-center">
                    <Button
                        asChild
                        variant="outline"
                        size="icon"
                        className="size-9 shrink-0 rounded-lg"
                    >
                        <Link
                            href={postsIndex()}
                            aria-label="Kembali ke daftar artikel"
                        >
                            <ArrowLeft className="size-4" />
                        </Link>
                    </Button>
                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-lg font-bold tracking-tight text-foreground sm:text-2xl">
                                {mode === 'create'
                                    ? 'Tulis Artikel Baru'
                                    : 'Edit Artikel'}
                            </h1>
                            {mode === 'edit' && post && (
                                <StatusBadge
                                    status={
                                        post.status === 'PUBLISHED'
                                            ? 'published'
                                            : 'draft'
                                    }
                                    label={
                                        post.status === 'PUBLISHED'
                                            ? 'Published'
                                            : 'Draft'
                                    }
                                />
                            )}
                        </div>
                        <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
                            {mode === 'create'
                                ? 'Buat berita atau artikel blog baru dengan editor rich text dan pengaturan SEO.'
                                : `Terakhir diperbarui: ${new Date(post?.updated_at ?? '').toLocaleString('id-ID')}`}
                        </p>
                    </div>
                </div>

                <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
                    {mode === 'edit' && post && (
                        <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="h-9 w-full rounded-lg sm:w-auto"
                        >
                            <a
                                href={blogShow.url(post.slug)}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <Eye className="size-4" />
                                Preview
                                <ExternalLink className="size-3 opacity-60" />
                            </a>
                        </Button>
                    )}

                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={form.processing}
                        onClick={() => handleSubmit('DRAFT')}
                        className={
                            mode === 'create'
                                ? 'h-9 w-full rounded-lg sm:w-auto'
                                : 'h-9 w-full rounded-lg sm:w-auto'
                        }
                    >
                        {form.processing && submittingStatus === 'DRAFT' ? (
                            <Loader2 className="size-4 animate-spin" />
                        ) : (
                            <Save className="size-4" />
                        )}
                        <span className="truncate">Simpan Draft</span>
                    </Button>

                    <Button
                        type="button"
                        size="sm"
                        disabled={form.processing}
                        onClick={() => handleSubmit('PUBLISHED')}
                        className={
                            mode === 'edit'
                                ? 'col-span-2 h-9 w-full rounded-lg bg-primary text-primary-foreground shadow-xs hover:bg-[#1D4ED8] sm:col-span-1 sm:w-auto'
                                : 'h-9 w-full rounded-lg bg-primary text-primary-foreground shadow-xs hover:bg-[#1D4ED8] sm:w-auto'
                        }
                    >
                        {form.processing && submittingStatus === 'PUBLISHED' ? (
                            <Loader2 className="size-4 animate-spin" />
                        ) : (
                            <Send className="size-4" />
                        )}
                        Publish Sekarang
                    </Button>
                </div>
            </div>

            {/* Main 2-Column Editor Layout */}
            <div className="grid min-w-0 grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-12">
                {/* Left Column: Title, Slug, Rich Text Content, Excerpt */}
                <div className="flex min-w-0 flex-col gap-5 sm:gap-6 lg:col-span-8">
                    <div className="min-w-0 rounded-xl border border-border bg-card p-4 shadow-xs sm:p-6">
                        <div className="flex flex-col gap-5">
                            {/* Title */}
                            <div className="space-y-2">
                                <Label htmlFor="post-title">
                                    Judul Artikel{' '}
                                    <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="post-title"
                                    value={form.data.title}
                                    onChange={(e) =>
                                        handleTitleChange(e.target.value)
                                    }
                                    placeholder="Contoh: Devlog #14 — Optimasi Rendering 2D di Godot 4"
                                    className="h-11 text-base font-medium"
                                />
                                <InputError message={form.errors.title} />
                            </div>

                            {/* Slug */}
                            <div className="space-y-2">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <Label htmlFor="post-slug">URL Slug</Label>
                                    <button
                                        type="button"
                                        onClick={handleResyncSlug}
                                        className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                                    >
                                        <RefreshCw className="size-3" />
                                        Generate dari judul
                                    </button>
                                </div>
                                <div className="flex min-w-0 items-center overflow-hidden rounded-lg border border-input bg-background focus-within:ring-2 focus-within:ring-ring/40">
                                    <span className="shrink-0 border-r border-border bg-muted/50 px-2.5 py-2 text-xs text-muted-foreground sm:px-3">
                                        /blog/
                                    </span>
                                    <input
                                        id="post-slug"
                                        type="text"
                                        value={form.data.slug}
                                        onChange={(e) =>
                                            handleSlugChange(e.target.value)
                                        }
                                        placeholder="judul-artikel-otomatis"
                                        className="h-9 min-w-0 flex-1 bg-transparent px-3 text-sm text-foreground outline-none"
                                    />
                                </div>
                                <InputError message={form.errors.slug} />
                            </div>

                            {/* Rich Text Editor */}
                            <div className="space-y-2">
                                <Label>
                                    Konten Artikel{' '}
                                    <span className="text-destructive">*</span>
                                </Label>
                                <RichTextEditor
                                    value={form.data.content}
                                    onChange={(html) =>
                                        form.setData('content', html)
                                    }
                                    uploadUrl={uploadImage.url()}
                                    error={form.errors.content}
                                />
                                <InputError message={form.errors.content} />
                            </div>

                            {/* Excerpt */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="post-excerpt">
                                        Ringkasan Singkat (Excerpt)
                                    </Label>
                                    <span className="text-xs text-muted-foreground">
                                        {form.data.excerpt.length}/600
                                    </span>
                                </div>
                                <textarea
                                    id="post-excerpt"
                                    rows={3}
                                    value={form.data.excerpt}
                                    onChange={(e) =>
                                        form.setData('excerpt', e.target.value)
                                    }
                                    placeholder="Tulis ringkasan singkat 1–2 kalimat yang tampil di halaman daftar blog. Jika dikosongkan, akan dibuat otomatis dari konten."
                                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15 focus:outline-none"
                                />
                                <InputError message={form.errors.excerpt} />
                            </div>
                        </div>
                    </div>

                    {/* SEO Settings Card */}
                    <div className="min-w-0 rounded-xl border border-border bg-card p-4 shadow-xs sm:p-6">
                        <div className="mb-4">
                            <h2 className="text-sm font-semibold text-foreground">
                                Pengaturan SEO (Opsional)
                            </h2>
                            <p className="text-xs text-muted-foreground">
                                Kustomisasi bagaimana artikel ini muncul di
                                mesin pencari seperti Google.
                            </p>
                        </div>

                        <div className="flex flex-col gap-4">
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="meta-title">
                                        Meta Title
                                    </Label>
                                    <span className="text-xs text-muted-foreground">
                                        {form.data.meta_title.length}/60 ideal
                                    </span>
                                </div>
                                <Input
                                    id="meta-title"
                                    value={form.data.meta_title}
                                    onChange={(e) =>
                                        form.setData(
                                            'meta_title',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Kosongkan untuk memakai judul artikel"
                                />
                                <InputError message={form.errors.meta_title} />
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="meta-description">
                                        Meta Description
                                    </Label>
                                    <span className="text-xs text-muted-foreground">
                                        {form.data.meta_description.length}/160
                                        ideal
                                    </span>
                                </div>
                                <textarea
                                    id="meta-description"
                                    rows={3}
                                    value={form.data.meta_description}
                                    onChange={(e) =>
                                        form.setData(
                                            'meta_description',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Deskripsi singkat yang menarik klik di hasil pencarian..."
                                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15 focus:outline-none"
                                />
                                <InputError
                                    message={form.errors.meta_description}
                                />
                            </div>

                            {/* Live Search Preview */}
                            <div className="overflow-hidden rounded-lg border border-border bg-muted/30 p-3.5 sm:p-4">
                                <p className="mb-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                                    Pratinjau Hasil Pencarian
                                </p>
                                <p className="truncate text-xs text-emerald-700 dark:text-emerald-400">
                                    /blog/{slugPreview}
                                </p>
                                <p className="mt-0.5 line-clamp-1 break-words text-sm font-semibold text-blue-700 sm:text-base dark:text-blue-400">
                                    {seoTitlePreview}
                                </p>
                                <p className="mt-1 line-clamp-2 break-words text-xs leading-relaxed text-muted-foreground">
                                    {seoDescPreview}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Thumbnail, Category, Tags, Publish Date */}
                <div className="flex min-w-0 flex-col gap-5 sm:gap-6 lg:col-span-4">
                    {/* Featured Image / Thumbnail */}
                    <div className="min-w-0 rounded-xl border border-border bg-card p-4 shadow-xs sm:p-5">
                        <h2 className="text-sm font-semibold text-foreground">
                            Thumbnail / Featured Image
                        </h2>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                            Rekomendasi rasio 16:9 (JPG, PNG, WEBP, maks 5MB).
                        </p>

                        <div className="mt-4 space-y-3">
                            {thumbnailPreview ? (
                                <div className="space-y-2">
                                    <div className="group relative overflow-hidden rounded-lg border border-border bg-muted">
                                        <img
                                            src={thumbnailPreview}
                                            alt="Thumbnail preview"
                                            className="aspect-video w-full object-cover"
                                        />
                                        <div className="absolute inset-0 hidden items-center justify-center gap-2 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100 sm:flex">
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="secondary"
                                                onClick={() =>
                                                    thumbnailInputRef.current?.click()
                                                }
                                            >
                                                <Upload className="size-3.5" />
                                                Ganti
                                            </Button>
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="destructive"
                                                onClick={handleRemoveThumbnail}
                                            >
                                                <Trash2 className="size-3.5" />
                                                Hapus
                                            </Button>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2 sm:hidden">
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            className="h-8 w-full text-xs"
                                            onClick={() =>
                                                thumbnailInputRef.current?.click()
                                            }
                                        >
                                            <Upload className="size-3.5" />
                                            Ganti
                                        </Button>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="destructive"
                                            className="h-8 w-full text-xs"
                                            onClick={handleRemoveThumbnail}
                                        >
                                            <Trash2 className="size-3.5" />
                                            Hapus
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() =>
                                        thumbnailInputRef.current?.click()
                                    }
                                    className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border bg-muted/20 p-4 text-center transition-colors hover:border-primary/50 hover:bg-muted/40"
                                >
                                    <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                                        <ImageIcon className="size-5" />
                                    </div>
                                    <div className="text-xs">
                                        <span className="font-semibold text-foreground">
                                            Klik untuk upload thumbnail
                                        </span>
                                        <p className="mt-0.5 text-muted-foreground">
                                            PNG, JPG, WEBP hingga 5MB
                                        </p>
                                    </div>
                                </button>
                            )}

                            <input
                                ref={thumbnailInputRef}
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/gif"
                                className="hidden"
                                onChange={(e) =>
                                    handleThumbnailFileChange(
                                        e.target.files?.[0] ?? null,
                                    )
                                }
                            />

                            <InputError message={form.errors.thumbnail} />

                            <div className="space-y-1.5 pt-1">
                                <Label
                                    htmlFor="thumbnail-url"
                                    className="text-xs text-muted-foreground"
                                >
                                    Atau tempel URL gambar eksternal
                                </Label>
                                <Input
                                    id="thumbnail-url"
                                    type="url"
                                    value={form.data.thumbnail_url}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        form.setData((prev) => ({
                                            ...prev,
                                            thumbnail_url: val,
                                            thumbnail: null,
                                            remove_thumbnail: false,
                                        }));
                                        setThumbnailPreview(val.trim() || null);
                                    }}
                                    placeholder="https://..."
                                    className="h-8 text-xs"
                                />
                                <InputError
                                    message={form.errors.thumbnail_url}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Category & Tags */}
                    <div className="min-w-0 rounded-xl border border-border bg-card p-4 shadow-xs sm:p-5">
                        <h2 className="text-sm font-semibold text-foreground">
                            Taksonomi &amp; Publikasi
                        </h2>

                        <div className="mt-4 flex flex-col gap-4">
                            {/* Category */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="post-category">
                                        Kategori
                                    </Label>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setCategoryDialogOpen(true)
                                        }
                                        className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                                    >
                                        <Plus className="size-3" />
                                        Tambah
                                    </button>
                                </div>
                                <Select
                                    value={form.data.category_id}
                                    onValueChange={(val) =>
                                        form.setData('category_id', val)
                                    }
                                >
                                    <SelectTrigger id="post-category">
                                        <SelectValue placeholder="Pilih kategori" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">
                                            Tanpa Kategori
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
                                <InputError message={form.errors.category_id} />
                            </div>

                            {/* Tags */}
                            <div className="space-y-2">
                                <Label htmlFor="post-tags">Tags</Label>
                                <div className="flex min-w-0 gap-2">
                                    <Input
                                        id="post-tags"
                                        value={tagInput}
                                        onChange={(e) =>
                                            setTagInput(e.target.value)
                                        }
                                        onKeyDown={(e) => {
                                            if (
                                                e.key === 'Enter' ||
                                                e.key === ','
                                            ) {
                                                e.preventDefault();
                                                handleAddTag(tagInput);
                                            }
                                        }}
                                        placeholder="Ketik tag lalu tekan Enter..."
                                        className="h-9 min-w-0 flex-1 text-sm"
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="h-9 shrink-0"
                                        onClick={() => handleAddTag(tagInput)}
                                    >
                                        Tambah
                                    </Button>
                                </div>

                                {form.data.tags.length > 0 && (
                                    <div className="flex flex-wrap gap-1.5 pt-1">
                                        {form.data.tags.map((tag) => (
                                            <span
                                                key={tag}
                                                className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary"
                                            >
                                                <Tag className="size-3" />
                                                {tag}
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleRemoveTag(tag)
                                                    }
                                                    className="ml-0.5 rounded-full hover:text-destructive"
                                                    aria-label={`Hapus tag ${tag}`}
                                                >
                                                    <X className="size-3" />
                                                </button>
                                            </span>
                                        ))}
                                    </div>
                                )}
                                <InputError message={form.errors.tags} />
                            </div>

                            {/* Published At */}
                            <div className="space-y-2">
                                <Label htmlFor="published-at">
                                    Tanggal Publikasi (Opsional)
                                </Label>
                                <Input
                                    id="published-at"
                                    type="datetime-local"
                                    value={form.data.published_at}
                                    onChange={(e) =>
                                        form.setData(
                                            'published_at',
                                            e.target.value,
                                        )
                                    }
                                    className="w-full max-w-full"
                                />
                                <p className="text-[11px] text-muted-foreground">
                                    Jika kosong, otomatis diisi waktu saat Anda
                                    menekan &ldquo;Publish Sekarang&rdquo;.
                                </p>
                                <InputError
                                    message={form.errors.published_at}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Create Category Dialog */}
            <Dialog
                open={categoryDialogOpen}
                onOpenChange={setCategoryDialogOpen}
            >
                <DialogContent className="sm:max-w-md">
                    <form onSubmit={handleCreateCategory}>
                        <DialogHeader>
                            <DialogTitle>Tambah Kategori Baru</DialogTitle>
                            <DialogDescription>
                                Kategori akan langsung tersedia untuk
                                mengelompokkan artikel blog Anda.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="my-4 space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="new-category-name">
                                    Nama Kategori
                                </Label>
                                <Input
                                    id="new-category-name"
                                    value={categoryForm.data.name}
                                    onChange={(e) =>
                                        categoryForm.setData(
                                            'name',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Contoh: Tutorial, Release Notes"
                                    required
                                />
                                <InputError
                                    message={categoryForm.errors.name}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="new-category-desc">
                                    Deskripsi (Opsional)
                                </Label>
                                <Input
                                    id="new-category-desc"
                                    value={categoryForm.data.description}
                                    onChange={(e) =>
                                        categoryForm.setData(
                                            'description',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Ringkasan singkat kategori..."
                                />
                                <InputError
                                    message={categoryForm.errors.description}
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setCategoryDialogOpen(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={categoryForm.processing}
                            >
                                {categoryForm.processing && (
                                    <Loader2 className="size-4 animate-spin" />
                                )}
                                Simpan Kategori
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
