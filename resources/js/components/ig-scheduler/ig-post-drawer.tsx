import { Link, router, useForm } from '@inertiajs/react';
import {
    Check,
    Copy,
    ExternalLink,
    FileJson,
    Settings,
    Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
    destroy as destroyPost,
    store as storePost,
    update as updatePost,
} from '@/actions/App/Http/Controllers/IgPostController';
import { CarouselAssetManager } from '@/components/ig-scheduler/carousel-asset-manager';
import InputError from '@/components/input-error';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { Spinner } from '@/components/ui/spinner';
import { useClipboard } from '@/hooks/use-clipboard';
import { cn } from '@/lib/utils';
import { index as teamIndex } from '@/routes/team';
import {
    IG_FORMAT_LABELS,
    IG_PILLAR_LABELS,
    IG_STATUS_LABELS,
    IG_STATUS_ORDER,
    type IgPostFormat,
    type IgPostItem,
    type IgPostPillar,
    type IgPostStatus,
    type IgTeamMember,
} from '@/types/ig-post';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    post: IgPostItem | null;
    teamMembers: IgTeamMember[];
    defaultScheduledDate?: string | null;
    carouselMakerUrl?: string | null;
};

type IgPostFormData = {
    title: string;
    caption: string;
    hashtags: string;
    format: IgPostFormat;
    pillar: IgPostPillar;
    status: IgPostStatus;
    scheduled_at: string;
    instagram_url: string;
    copywriter_id: string;
    designer_id: string;
    slides: File[];
};

const CAPTION_LIMIT = 2200;

function formatDateTimeLocal(isoString: string | null): string {
    if (!isoString) {
        return '';
    }

    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) {
        return '';
    }

    const pad = (n: number) => String(n).padStart(2, '0');

    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function IgPostDrawer({
    open,
    onOpenChange,
    post,
    teamMembers,
    defaultScheduledDate,
    carouselMakerUrl,
}: Props) {
    const [copiedText, copy] = useClipboard();
    const [confirmingDelete, setConfirmingDelete] = useState(false);

    const form = useForm<IgPostFormData>({
        title: '',
        caption: '',
        hashtags: '',
        format: 'carousel',
        pillar: 'devlog',
        status: 'draft',
        scheduled_at: '',
        instagram_url: '',
        copywriter_id: 'none',
        designer_id: 'none',
        slides: [],
    });

    useEffect(() => {
        if (!open) {
            setConfirmingDelete(false);
            return;
        }

        if (post) {
            form.setData({
                title: post.title,
                caption: post.caption ?? '',
                hashtags: post.hashtags ?? '',
                format: post.format,
                pillar: post.pillar,
                status: post.status,
                scheduled_at: formatDateTimeLocal(post.scheduled_at),
                instagram_url: post.instagram_url ?? '',
                copywriter_id: post.copywriter_id
                    ? String(post.copywriter_id)
                    : 'none',
                designer_id: post.designer_id
                    ? String(post.designer_id)
                    : 'none',
                slides: [],
            });
        } else {
            form.setData({
                title: '',
                caption: '',
                hashtags: '#rtrwstudio',
                format: 'carousel',
                pillar: 'devlog',
                status: 'idea',
                scheduled_at: defaultScheduledDate
                    ? `${defaultScheduledDate}T19:00`
                    : '',
                instagram_url: '',
                copywriter_id: 'none',
                designer_id: 'none',
                slides: [],
            });
        }

        form.clearErrors();
        setConfirmingDelete(false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, post?.id, defaultScheduledDate]);

    const captionLength = form.data.caption.length;

    const handleCopyCaption = async () => {
        const combined = [
            form.data.caption.trim(),
            form.data.hashtags.trim(),
        ]
            .filter(Boolean)
            .join('\n\n');

        if (!combined) {
            toast.info('Caption dan hashtag masih kosong.');
            return;
        }

        const ok = await copy(combined);
        if (ok) {
            toast.success('Caption & hashtag disalin ke clipboard.');
        }
    };

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();

        const payload = {
            title: form.data.title,
            caption: form.data.caption || null,
            hashtags: form.data.hashtags || null,
            format: form.data.format,
            pillar: form.data.pillar,
            status: form.data.status,
            scheduled_at: form.data.scheduled_at || null,
            instagram_url: form.data.instagram_url || null,
            copywriter_id:
                form.data.copywriter_id !== 'none'
                    ? Number(form.data.copywriter_id)
                    : null,
            designer_id:
                form.data.designer_id !== 'none'
                    ? Number(form.data.designer_id)
                    : null,
        };

        if (post) {
            form.transform(() => payload);
            form.put(updatePost.url(post.id), {
                preserveScroll: true,
                onSuccess: () => onOpenChange(false),
            });
        } else {
            form.transform(() => ({
                ...payload,
                slides: form.data.slides,
            }));
            form.post(storePost.url(), {
                forceFormData: form.data.slides.length > 0,
                preserveScroll: true,
                onSuccess: () => onOpenChange(false),
            });
        }
    };

    const handleDownloadCarouselJson = () => {
        if (!post?.carousel_data) {
            return;
        }

        const blob = new Blob([JSON.stringify(post.carousel_data, null, 2)], {
            type: 'application/json',
        });
        const url = URL.createObjectURL(blob);
        const slug =
            post.title
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '') || `ig-post-${post.id}`;

        const link = document.createElement('a');
        link.href = url;
        link.download = `${slug}-carousel.json`;
        link.click();
        URL.revokeObjectURL(url);
    };

    const handleDelete = () => {
        if (!post) {
            return;
        }

        router.delete(destroyPost.url(post.id), {
            preserveScroll: true,
            onSuccess: () => onOpenChange(false),
        });
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className="flex w-full flex-col gap-0 p-0 sm:max-w-2xl"
            >
                <SheetHeader className="border-b border-border bg-card px-6 py-5 text-left">
                    <div className="flex items-center gap-2.5 pr-8">
                        <SheetTitle className="text-lg font-semibold tracking-tight text-foreground">
                            {post ? 'Detail Konten IG' : 'Buat Jadwal IG Baru'}
                        </SheetTitle>
                        <StatusBadge
                            status={form.data.status}
                            label={IG_STATUS_LABELS[form.data.status]}
                        />
                    </div>
                    <SheetDescription className="text-xs text-muted-foreground">
                        {post
                            ? 'Perbarui detail, caption, jadwal tayang (WIB), dan slide carousel.'
                            : 'Rencanakan topik konten Instagram, PIC, caption, dan aset visual.'}
                    </SheetDescription>
                </SheetHeader>

                <form
                    onSubmit={handleSubmit}
                    className="flex flex-1 flex-col overflow-hidden"
                >
                    <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
                        {/* Title */}
                        <div className="grid gap-2">
                            <Label htmlFor="ig-title">Judul Topik</Label>
                            <Input
                                id="ig-title"
                                value={form.data.title}
                                onChange={(e) =>
                                    form.setData('title', e.target.value)
                                }
                                placeholder="Contoh: Devlog #13: Boss Fight Mechanics The 7"
                                required
                            />
                            <InputError message={form.errors.title} />
                        </div>

                        {/* Format, Pillar, Status */}
                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="grid gap-2">
                                <Label>Format</Label>
                                <Select
                                    value={form.data.format}
                                    onValueChange={(value) =>
                                        form.setData(
                                            'format',
                                            value as IgPostFormat,
                                        )
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {(
                                            Object.keys(
                                                IG_FORMAT_LABELS,
                                            ) as IgPostFormat[]
                                        ).map((key) => (
                                            <SelectItem key={key} value={key}>
                                                {IG_FORMAT_LABELS[key]}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={form.errors.format} />
                            </div>

                            <div className="grid gap-2">
                                <Label>Pilar Konten</Label>
                                <Select
                                    value={form.data.pillar}
                                    onValueChange={(value) =>
                                        form.setData(
                                            'pillar',
                                            value as IgPostPillar,
                                        )
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {(
                                            Object.keys(
                                                IG_PILLAR_LABELS,
                                            ) as IgPostPillar[]
                                        ).map((key) => (
                                            <SelectItem key={key} value={key}>
                                                {IG_PILLAR_LABELS[key]}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={form.errors.pillar} />
                            </div>

                            <div className="grid gap-2">
                                <Label>Status</Label>
                                <Select
                                    value={form.data.status}
                                    onValueChange={(value) =>
                                        form.setData(
                                            'status',
                                            value as IgPostStatus,
                                        )
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {IG_STATUS_ORDER.map((key) => (
                                            <SelectItem key={key} value={key}>
                                                {IG_STATUS_LABELS[key]}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={form.errors.status} />
                            </div>
                        </div>

                        {/* Schedule & PICs */}
                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="grid gap-2">
                                <Label htmlFor="ig-scheduled-at">
                                    Jadwal Tayang (WIB)
                                </Label>
                                <Input
                                    id="ig-scheduled-at"
                                    type="datetime-local"
                                    value={form.data.scheduled_at}
                                    onChange={(e) =>
                                        form.setData(
                                            'scheduled_at',
                                            e.target.value,
                                        )
                                    }
                                />
                                <InputError
                                    message={form.errors.scheduled_at}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label>PIC Copywriter</Label>
                                <Select
                                    value={form.data.copywriter_id}
                                    onValueChange={(value) =>
                                        form.setData('copywriter_id', value)
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Pilih PIC" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">
                                            Belum ditentukan
                                        </SelectItem>
                                        {teamMembers.map((member) => (
                                            <SelectItem
                                                key={member.id}
                                                value={String(member.id)}
                                            >
                                                {member.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="grid gap-2">
                                <Label>PIC Designer</Label>
                                <Select
                                    value={form.data.designer_id}
                                    onValueChange={(value) =>
                                        form.setData('designer_id', value)
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Pilih PIC" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">
                                            Belum ditentukan
                                        </SelectItem>
                                        {teamMembers.map((member) => (
                                            <SelectItem
                                                key={member.id}
                                                value={String(member.id)}
                                            >
                                                {member.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <Separator />

                        {/* Caption & Hashtag Editor */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between gap-2">
                                <Label htmlFor="ig-caption">
                                    Caption Instagram
                                </Label>
                                <div className="flex items-center gap-3">
                                    <span
                                        className={cn(
                                            'text-xs tabular-nums',
                                            captionLength > CAPTION_LIMIT
                                                ? 'font-semibold text-destructive'
                                                : captionLength > 2000
                                                  ? 'text-amber-600'
                                                  : 'text-muted-foreground',
                                        )}
                                    >
                                        {captionLength.toLocaleString('id-ID')}{' '}
                                        / 2.200
                                    </span>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={handleCopyCaption}
                                        className="h-7 rounded-md px-2.5 text-xs"
                                    >
                                        {copiedText ? (
                                            <Check className="size-3.5 text-status-published-fg" />
                                        ) : (
                                            <Copy className="size-3.5" />
                                        )}
                                        Copy Caption
                                    </Button>
                                </div>
                            </div>
                            <textarea
                                id="ig-caption"
                                rows={5}
                                maxLength={CAPTION_LIMIT}
                                value={form.data.caption}
                                onChange={(e) =>
                                    form.setData('caption', e.target.value)
                                }
                                placeholder="Tulis hook, body, dan call-to-action di sini..."
                                className="flex w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm leading-relaxed text-foreground shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                            />
                            <InputError message={form.errors.caption} />

                            <div className="grid gap-2">
                                <Label htmlFor="ig-hashtags">Hashtags</Label>
                                <Input
                                    id="ig-hashtags"
                                    value={form.data.hashtags}
                                    onChange={(e) =>
                                        form.setData('hashtags', e.target.value)
                                    }
                                    placeholder="#rtrwstudio #gamedev #the7game"
                                />
                                <InputError message={form.errors.hashtags} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="ig-url">
                                    Link Postingan Instagram (Opsional)
                                </Label>
                                <Input
                                    id="ig-url"
                                    type="url"
                                    value={form.data.instagram_url}
                                    onChange={(e) =>
                                        form.setData(
                                            'instagram_url',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="https://www.instagram.com/p/..."
                                />
                                <InputError
                                    message={form.errors.instagram_url}
                                />
                            </div>
                        </div>

                        <Separator />

                        {/* Deep Link & Editable JSON Controls for External IG Carousel Maker */}
                        {post && (
                            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 px-4 py-3">
                                <div className="space-y-0.5">
                                    <div className="flex items-center gap-2">
                                        <p className="text-xs font-semibold text-foreground">
                                            IG Carousel Maker
                                        </p>
                                        {post.carousel_data && (
                                            <span className="inline-flex items-center rounded-full bg-status-published-bg px-2 py-0.5 text-[10px] font-medium text-status-published-fg">
                                                Editable JSON tersimpan
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-[11px] text-muted-foreground">
                                        {post.carousel_data
                                            ? `Lanjutkan edit desain JSON Post #${post.id} atau unduh file JSON-nya.`
                                            : carouselMakerUrl
                                              ? `Buka editor carousel dengan konteks Post #${post.id} terisi otomatis.`
                                              : 'Atur URL IG Carousel Maker di Team → Webhooks & Integrations agar bisa dibuka langsung.'}
                                    </p>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    {post.carousel_data && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={handleDownloadCarouselJson}
                                            className="h-8 rounded-lg bg-card text-xs"
                                        >
                                            <FileJson className="size-3.5" />
                                            Download JSON
                                        </Button>
                                    )}
                                    {carouselMakerUrl ? (
                                        <Button
                                            asChild
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            className="h-8 rounded-lg bg-card text-xs"
                                        >
                                            <a
                                                href={`${carouselMakerUrl.replace(/\/$/, '')}?post_id=${post.id}&title=${encodeURIComponent(post.title)}&pillar=${post.pillar}&format=${post.format}`}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                {post.carousel_data
                                                    ? 'Edit in Carousel Maker'
                                                    : 'Open in Carousel Maker'}
                                                <ExternalLink className="size-3.5" />
                                            </a>
                                        </Button>
                                    ) : (
                                        <Button
                                            asChild
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            className="h-8 rounded-lg bg-card text-xs"
                                        >
                                            <Link href={teamIndex()}>
                                                <Settings className="size-3.5" />
                                                Atur URL Carousel Maker
                                            </Link>
                                        </Button>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Carousel Asset Manager */}
                        <CarouselAssetManager
                            postId={post?.id}
                            existingMedia={post?.media ?? []}
                            pendingFiles={form.data.slides}
                            onPendingFilesChange={(files) =>
                                form.setData('slides', files)
                            }
                        />
                    </div>

                    {/* Sticky Footer */}
                    <div className="flex items-center justify-between gap-3 border-t border-border bg-card px-6 py-4">
                        <div>
                            {post &&
                                (confirmingDelete ? (
                                    <div className="flex items-center gap-2">
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            size="sm"
                                            onClick={handleDelete}
                                        >
                                            Konfirmasi Hapus
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() =>
                                                setConfirmingDelete(false)
                                            }
                                        >
                                            Batal
                                        </Button>
                                    </div>
                                ) : (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() =>
                                            setConfirmingDelete(true)
                                        }
                                        className="text-muted-foreground hover:text-destructive"
                                    >
                                        <Trash2 className="size-4" />
                                        Hapus
                                    </Button>
                                ))}
                        </div>

                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={form.processing}
                                className="rounded-lg bg-primary text-primary-foreground hover:bg-[#1D4ED8]"
                            >
                                {form.processing && <Spinner />}
                                {post ? 'Simpan Perubahan' : 'Buat Jadwal'}
                            </Button>
                        </div>
                    </div>
                </form>
            </SheetContent>
        </Sheet>
    );
}
