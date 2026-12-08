import { Head, router } from '@inertiajs/react';
import {
    Calendar,
    CalendarDays,
    Copy,
    Download,
    Images,
    Layers,
    LayoutList,
    Pencil,
    Plus,
    Search,
    SquareKanban,
} from 'lucide-react';
import { type DragEvent, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { updateStatus } from '@/actions/App/Http/Controllers/IgPostController';
import { downloadZip } from '@/actions/App/Http/Controllers/IgPostMediaController';
import { IgCalendarView } from '@/components/ig-scheduler/ig-calendar-view';
import { IgPostDrawer } from '@/components/ig-scheduler/ig-post-drawer';
import { StatusBadge } from '@/components/status-badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useClipboard } from '@/hooks/use-clipboard';
import { useInitials } from '@/hooks/use-initials';
import { cn } from '@/lib/utils';
import { index as igSchedulerIndex } from '@/routes/ig-scheduler';
import {
    IG_FORMAT_LABELS,
    IG_PILLAR_BADGE_CLASSES,
    IG_PILLAR_LABELS,
    IG_STATUS_LABELS,
    IG_STATUS_ORDER,
    type IgPostFormat,
    type IgPostItem,
    type IgPostPillar,
    type IgPostStatus,
    type IgSchedulerFilters,
    type IgTeamMember,
} from '@/types/ig-post';

type Props = {
    posts: IgPostItem[];
    teamMembers: IgTeamMember[];
    carouselMakerUrl: string | null;
    filters: IgSchedulerFilters;
};

type ViewTab = 'overview' | 'calendar' | 'board' | 'assets';

function formatScheduledWib(iso: string | null): string {
    if (!iso) {
        return 'Belum dijadwalkan';
    }

    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
        return 'Belum dijadwalkan';
    }

    return (
        new Intl.DateTimeFormat('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        }).format(date) + ' WIB'
    );
}

export default function IgSchedulerIndex({
    posts,
    teamMembers,
    carouselMakerUrl,
    filters,
}: Props) {
    const [, copy] = useClipboard();
    const getInitials = useInitials();

    const [activeTab, setActiveTab] = useState<ViewTab>('overview');
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [selectedPostId, setSelectedPostId] = useState<number | null>(null);
    const [defaultScheduledDate, setDefaultScheduledDate] = useState<
        string | null
    >(null);
    const [searchQuery, setSearchQuery] = useState(filters.search);
    const [draggingPostId, setDraggingPostId] = useState<number | null>(null);
    const [dragOverStatus, setDragOverStatus] = useState<IgPostStatus | null>(
        null,
    );
    const [pendingStatuses, setPendingStatuses] = useState<
        Record<number, IgPostStatus>
    >({});
    const statusRequestSeqRef = useRef<Record<number, number>>({});

    const displayPosts = useMemo(
        () =>
            posts.map((post) => {
                const pendingStatus = pendingStatuses[post.id];

                return pendingStatus !== undefined &&
                    pendingStatus !== post.status
                    ? { ...post, status: pendingStatus }
                    : post;
            }),
        [posts, pendingStatuses],
    );

    const selectedPost = useMemo(
        () => displayPosts.find((post) => post.id === selectedPostId) ?? null,
        [displayPosts, selectedPostId],
    );

    const postsWithAssets = useMemo(
        () => displayPosts.filter((post) => post.media.length > 0),
        [displayPosts],
    );

    const applyFilters = (next: Partial<IgSchedulerFilters>) => {
        const merged: IgSchedulerFilters = {
            ...filters,
            search: searchQuery,
            ...next,
        };

        const query: Record<string, string> = {};
        if (merged.pillar !== 'all') {
            query.pillar = merged.pillar;
        }
        if (merged.format !== 'all') {
            query.format = merged.format;
        }
        if (merged.status !== 'all') {
            query.status = merged.status;
        }
        if (merged.search.trim() !== '') {
            query.search = merged.search.trim();
        }

        router.get(igSchedulerIndex.url({ query }), {}, {
            only: ['posts', 'filters'],
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const openCreateDrawer = (dateIso: string | null = null) => {
        setSelectedPostId(null);
        setDefaultScheduledDate(dateIso);
        setDrawerOpen(true);
    };

    const openEditDrawer = (post: IgPostItem) => {
        setSelectedPostId(post.id);
        setDefaultScheduledDate(null);
        setDrawerOpen(true);
    };

    const handleCopyPostCaption = async (post: IgPostItem) => {
        const combined = [post.caption?.trim(), post.hashtags?.trim()]
            .filter(Boolean)
            .join('\n\n');

        if (!combined) {
            toast.info('Konten ini belum memiliki caption.');
            return;
        }

        const ok = await copy(combined);
        if (ok) {
            toast.success('Caption & hashtag disalin.');
        }
    };

    const handleDropOnStatus = (
        event: DragEvent<HTMLDivElement>,
        targetStatus: IgPostStatus,
    ) => {
        event.preventDefault();
        setDragOverStatus(null);

        const transferredId = Number(event.dataTransfer.getData('text/plain'));
        const postId =
            draggingPostId ??
            (Number.isFinite(transferredId) && transferredId > 0
                ? transferredId
                : null);

        setDraggingPostId(null);

        if (postId === null) {
            return;
        }

        const post = displayPosts.find((item) => item.id === postId);

        if (!post || post.status === targetStatus) {
            return;
        }

        const nextSeq = (statusRequestSeqRef.current[post.id] ?? 0) + 1;
        statusRequestSeqRef.current[post.id] = nextSeq;

        setPendingStatuses((prev) => ({
            ...prev,
            [post.id]: targetStatus,
        }));

        const clearPendingIfLatest = () => {
            if (statusRequestSeqRef.current[post.id] !== nextSeq) {
                return;
            }

            setPendingStatuses((prev) => {
                if (!(post.id in prev)) {
                    return prev;
                }

                const next = { ...prev };
                delete next[post.id];

                return next;
            });
        };

        router.patch(
            updateStatus.url(post.id),
            { status: targetStatus },
            {
                async: true,
                only: ['posts'],
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => {
                    clearPendingIfLatest();
                },
                onError: () => {
                    clearPendingIfLatest();
                    toast.error('Gagal memperbarui status konten.');
                },
                onNetworkError: () => {
                    clearPendingIfLatest();
                    toast.error('Koneksi gagal saat memperbarui status konten.');
                },
                onHttpException: () => {
                    clearPendingIfLatest();
                    toast.error('Gagal memperbarui status konten.');
                },
            },
        );
    };

    return (
        <>
            <Head title="IG Scheduler" />

            <div className="flex flex-col gap-6">
                {/* Page Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground">
                            IG Content Scheduler
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Rencanakan jadwal posting, kelola caption, dan
                            siapkan slide carousel Instagram RTRw Studio.
                        </p>
                    </div>

                    <Button
                        type="button"
                        onClick={() => openCreateDrawer()}
                        className="h-9 rounded-lg bg-primary px-4 text-primary-foreground shadow-xs hover:bg-[#1D4ED8]"
                    >
                        <Plus className="size-4" strokeWidth={2} />
                        Create Post
                    </Button>
                </div>

                {/* Segmented Tabs + Filter Pills */}
                <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
                    <div className="flex w-full items-center gap-1 overflow-x-auto rounded-lg border border-border bg-card p-1 shadow-xs sm:w-fit">
                        <button
                            type="button"
                            onClick={() => setActiveTab('overview')}
                            className={cn(
                                'inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors',
                                activeTab === 'overview'
                                    ? 'bg-muted font-semibold text-foreground'
                                    : 'text-muted-foreground hover:text-foreground',
                            )}
                        >
                            <LayoutList className="size-3.5" />
                            Overview
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('calendar')}
                            className={cn(
                                'inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors',
                                activeTab === 'calendar'
                                    ? 'bg-muted font-semibold text-foreground'
                                    : 'text-muted-foreground hover:text-foreground',
                            )}
                        >
                            <CalendarDays className="size-3.5" />
                            Calendar
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('board')}
                            className={cn(
                                'inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors',
                                activeTab === 'board'
                                    ? 'bg-muted font-semibold text-foreground'
                                    : 'text-muted-foreground hover:text-foreground',
                            )}
                        >
                            <SquareKanban className="size-3.5" />
                            Board
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('assets')}
                            className={cn(
                                'inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors',
                                activeTab === 'assets'
                                    ? 'bg-muted font-semibold text-foreground'
                                    : 'text-muted-foreground hover:text-foreground',
                            )}
                        >
                            <Images className="size-3.5" />
                            Assets ({postsWithAssets.length})
                        </button>
                    </div>

                    {/* Pill Filters */}
                    <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
                        <div className="relative col-span-2 w-full sm:w-52">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={searchQuery}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setSearchQuery(val);
                                    if (val === '') {
                                        applyFilters({ search: '' });
                                    }
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        applyFilters({ search: searchQuery });
                                    }
                                }}
                                placeholder="Cari topik atau hashtag..."
                                className="h-9 rounded-lg bg-card pl-8 text-xs shadow-xs"
                            />
                        </div>

                        <Select
                            value={filters.pillar}
                            onValueChange={(value) =>
                                applyFilters({ pillar: value })
                            }
                        >
                            <SelectTrigger className="h-9 w-full rounded-lg bg-card text-xs shadow-xs sm:w-auto sm:min-w-[140px]">
                                <SelectValue placeholder="Pillar: All" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Pillar: All</SelectItem>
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

                        <Select
                            value={filters.format}
                            onValueChange={(value) =>
                                applyFilters({ format: value })
                            }
                        >
                            <SelectTrigger className="h-9 w-full rounded-lg bg-card text-xs shadow-xs sm:w-auto sm:min-w-[125px]">
                                <SelectValue placeholder="Format: All" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Format: All</SelectItem>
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

                        <Select
                            value={filters.status}
                            onValueChange={(value) =>
                                applyFilters({ status: value })
                            }
                        >
                            <SelectTrigger className="col-span-2 h-9 w-full rounded-lg bg-card text-xs shadow-xs sm:col-span-1 sm:w-auto sm:min-w-[130px]">
                                <SelectValue placeholder="Status: All" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Status: All</SelectItem>
                                {IG_STATUS_ORDER.map((key) => (
                                    <SelectItem key={key} value={key}>
                                        {IG_STATUS_LABELS[key]}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {/* OVERVIEW TAB: Borderless Clean Data Rows */}
                {activeTab === 'overview' && (
                    <section className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
                        {displayPosts.length === 0 ? (
                            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                                <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                    <Layers
                                        className="size-6"
                                        strokeWidth={1.5}
                                    />
                                </div>
                                <h2 className="mt-4 text-base font-semibold text-foreground">
                                    Belum ada jadwal konten
                                </h2>
                                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                                    Mulai buat jadwal posting Instagram pertama
                                    untuk tim RTRw Studio.
                                </p>
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={() => openCreateDrawer()}
                                    className="mt-5 rounded-lg bg-primary text-primary-foreground hover:bg-[#1D4ED8]"
                                >
                                    <Plus className="size-4" />
                                    Buat Jadwal Pertama
                                </Button>
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-100 dark:divide-slate-800">
                                {displayPosts.map((post) => {
                                    const cover = post.media[0];
                                    const pics = [
                                        post.copywriter,
                                        post.designer,
                                    ].filter(
                                        (member, idx, arr): member is IgTeamMember =>
                                            member !== null &&
                                            arr.findIndex(
                                                (m) => m?.id === member.id,
                                            ) === idx,
                                    );

                                    return (
                                        <div
                                            key={post.id}
                                            className="flex flex-col justify-between gap-4 px-5 py-4 transition-colors hover:bg-muted/40 lg:flex-row lg:items-center"
                                        >
                                            {/* Left: Thumbnail + Topic + Meta */}
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    openEditDrawer(post)
                                                }
                                                className="flex min-w-0 flex-1 items-center gap-4 text-left"
                                            >
                                                <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted">
                                                    {cover ? (
                                                        <img
                                                            src={cover.url}
                                                            alt={post.title}
                                                            loading="lazy"
                                                            decoding="async"
                                                            className="size-full object-cover"
                                                        />
                                                    ) : (
                                                        <Layers
                                                            className="size-5 text-muted-foreground"
                                                            strokeWidth={1.5}
                                                        />
                                                    )}
                                                    {post.media.length > 0 && (
                                                        <span className="absolute right-0.5 bottom-0.5 rounded bg-slate-900/80 px-1 text-[9px] font-semibold text-white tabular-nums">
                                                            {post.media.length}
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <p className="truncate text-sm font-semibold text-foreground">
                                                            {post.title}
                                                        </p>
                                                        <span
                                                            className={cn(
                                                                'inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium',
                                                                IG_PILLAR_BADGE_CLASSES[
                                                                    post.pillar
                                                                ],
                                                            )}
                                                        >
                                                            {
                                                                IG_PILLAR_LABELS[
                                                                    post.pillar
                                                                ]
                                                            }
                                                        </span>
                                                    </div>
                                                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                                                        <span>
                                                            {
                                                                IG_FORMAT_LABELS[
                                                                    post.format
                                                                ]
                                                            }
                                                        </span>
                                                        <span>·</span>
                                                        <span className="inline-flex items-center gap-1 tabular-nums">
                                                            <Calendar className="size-3.5" />
                                                            {formatScheduledWib(
                                                                post.scheduled_at,
                                                            )}
                                                        </span>
                                                    </div>
                                                </div>
                                            </button>

                                            {/* Right: PIC Avatars + Status Pill + Quick Actions */}
                                            <div className="flex flex-wrap items-center justify-between gap-3 lg:justify-end">
                                                <div className="flex -space-x-2">
                                                    {pics.map((member) => (
                                                        <Avatar
                                                            key={member.id}
                                                            className="size-7 border-2 border-card"
                                                            title={member.name}
                                                        >
                                                            <AvatarImage
                                                                src={
                                                                    member.avatar_path ??
                                                                    undefined
                                                                }
                                                                alt={
                                                                    member.name
                                                                }
                                                            />
                                                            <AvatarFallback className="bg-primary/10 text-[10px] font-semibold text-primary">
                                                                {getInitials(
                                                                    member.name,
                                                                )}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                    ))}
                                                </div>

                                                <StatusBadge
                                                    status={post.status}
                                                    label={
                                                        IG_STATUS_LABELS[
                                                            post.status
                                                        ]
                                                    }
                                                />

                                                <div className="flex items-center gap-1">
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        className="size-8 text-muted-foreground hover:text-foreground"
                                                        title="Copy Caption"
                                                        onClick={() =>
                                                            handleCopyPostCaption(
                                                                post,
                                                            )
                                                        }
                                                    >
                                                        <Copy className="size-4" />
                                                    </Button>

                                                    {post.media.length > 0 && (
                                                        <Button
                                                            asChild
                                                            variant="ghost"
                                                            size="icon"
                                                            className="size-8 text-muted-foreground hover:text-foreground"
                                                            title="Download All (.ZIP)"
                                                        >
                                                            <a
                                                                href={downloadZip.url(
                                                                    post.id,
                                                                )}
                                                            >
                                                                <Download className="size-4" />
                                                            </a>
                                                        </Button>
                                                    )}

                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        className="size-8 text-muted-foreground hover:text-foreground"
                                                        title="Edit Detail"
                                                        onClick={() =>
                                                            openEditDrawer(post)
                                                        }
                                                    >
                                                        <Pencil className="size-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </section>
                )}

                {/* CALENDAR TAB: Monthly & Weekly Grid */}
                {activeTab === 'calendar' && (
                    <IgCalendarView
                        posts={displayPosts}
                        onSelectPost={openEditDrawer}
                        onSelectDate={(dateIso) => openCreateDrawer(dateIso)}
                    />
                )}

                {/* BOARD / PIPELINE TAB: Kanban with Drag-and-Drop */}
                {activeTab === 'board' && (
                    <section className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 md:grid md:grid-cols-2 md:gap-4 md:overflow-visible md:pb-0 xl:grid-cols-5">
                        {IG_STATUS_ORDER.map((status) => {
                            const columnPosts = displayPosts.filter(
                                (post) => post.status === status,
                            );

                            return (
                                <div
                                    key={status}
                                    onDragOver={(event) => {
                                        event.preventDefault();
                                        event.dataTransfer.dropEffect = 'move';
                                        if (dragOverStatus !== status) {
                                            setDragOverStatus(status);
                                        }
                                    }}
                                    onDragLeave={(event) => {
                                        if (
                                            !event.currentTarget.contains(
                                                event.relatedTarget as Node | null,
                                            )
                                        ) {
                                            setDragOverStatus((current) =>
                                                current === status
                                                    ? null
                                                    : current,
                                            );
                                        }
                                    }}
                                    onDrop={(event) =>
                                        handleDropOnStatus(event, status)
                                    }
                                    className={cn(
                                        'flex min-h-[340px] w-[275px] shrink-0 snap-start flex-col rounded-xl border border-border bg-muted/40 p-3 transition-colors md:min-h-[360px] md:w-auto',
                                        dragOverStatus === status &&
                                            'border-primary bg-primary/5',
                                    )}
                                >
                                    <div className="mb-3 flex items-center justify-between px-1">
                                        <StatusBadge
                                            status={status}
                                            label={IG_STATUS_LABELS[status]}
                                        />
                                        <span className="text-xs font-semibold text-muted-foreground tabular-nums">
                                            {columnPosts.length}
                                        </span>
                                    </div>

                                    <div className="flex flex-1 flex-col gap-2.5">
                                        {columnPosts.map((post) => (
                                            <div
                                                key={post.id}
                                                draggable
                                                onDragStart={(event) => {
                                                    event.dataTransfer.setData(
                                                        'text/plain',
                                                        String(post.id),
                                                    );
                                                    event.dataTransfer.effectAllowed =
                                                        'move';
                                                    setDraggingPostId(post.id);
                                                }}
                                                onDragEnd={() => {
                                                    setDraggingPostId(null);
                                                    setDragOverStatus(null);
                                                }}
                                                onClick={() =>
                                                    openEditDrawer(post)
                                                }
                                                role="button"
                                                tabIndex={0}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        openEditDrawer(post);
                                                    }
                                                }}
                                                className={cn(
                                                    'cursor-grab rounded-xl border border-border bg-card p-3.5 shadow-xs transition-all hover:border-slate-300 active:cursor-grabbing dark:hover:border-slate-600',
                                                    draggingPostId ===
                                                        post.id && 'opacity-50',
                                                )}
                                            >
                                                {post.media[0] && (
                                                    <div className="mb-2.5 aspect-video overflow-hidden rounded-lg bg-muted">
                                                        <img
                                                            src={
                                                                post.media[0]
                                                                    .url
                                                            }
                                                            alt={post.title}
                                                            draggable={false}
                                                            className="size-full object-cover"
                                                        />
                                                    </div>
                                                )}
                                                <span
                                                    className={cn(
                                                        'inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium',
                                                        IG_PILLAR_BADGE_CLASSES[
                                                            post.pillar
                                                        ],
                                                    )}
                                                >
                                                    {
                                                        IG_PILLAR_LABELS[
                                                            post.pillar
                                                        ]
                                                    }
                                                </span>
                                                <p className="mt-2 line-clamp-2 text-xs font-semibold text-foreground">
                                                    {post.title}
                                                </p>
                                                <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
                                                    <span>
                                                        {
                                                            IG_FORMAT_LABELS[
                                                                post.format
                                                            ]
                                                        }
                                                    </span>
                                                    <span className="tabular-nums">
                                                        {post.media.length}{' '}
                                                        slide
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </section>
                )}

                {/* ASSETS TAB: Carousel Bundles Grid */}
                {activeTab === 'assets' && (
                    <section>
                        {postsWithAssets.length === 0 ? (
                            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center shadow-xs">
                                <Images
                                    className="size-8 text-muted-foreground"
                                    strokeWidth={1.5}
                                />
                                <h2 className="mt-3 text-base font-semibold text-foreground">
                                    Belum ada aset visual diunggah
                                </h2>
                                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                                    Buka salah satu jadwal konten untuk
                                    mengunggah slide carousel (maks. 10 slide)
                                    dan unduh dalam format .ZIP.
                                </p>
                            </div>
                        ) : (
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {postsWithAssets.map((post) => (
                                    <div
                                        key={post.id}
                                        className="flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xs"
                                    >
                                        <button
                                            type="button"
                                            onClick={() => openEditDrawer(post)}
                                            className="relative aspect-4/3 overflow-hidden bg-muted"
                                        >
                                            <img
                                                src={post.media[0].url}
                                                alt={post.title}
                                                className="size-full object-cover transition-transform hover:scale-105"
                                            />
                                            <span className="absolute top-3 right-3 rounded-full bg-slate-900/75 px-2.5 py-0.5 text-xs font-medium text-white tabular-nums backdrop-blur-xs">
                                                {post.media.length} slide
                                            </span>
                                        </button>

                                        <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                                            <div>
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="text-[11px] font-medium text-muted-foreground">
                                                        {
                                                            IG_FORMAT_LABELS[
                                                                post.format
                                                            ]
                                                        }
                                                    </span>
                                                    <StatusBadge
                                                        status={post.status}
                                                        label={
                                                            IG_STATUS_LABELS[
                                                                post.status
                                                            ]
                                                        }
                                                    />
                                                </div>
                                                <h3 className="mt-1.5 line-clamp-1 text-sm font-semibold text-foreground">
                                                    {post.title}
                                                </h3>
                                            </div>

                                            <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 px-2.5 text-xs"
                                                    onClick={() =>
                                                        openEditDrawer(post)
                                                    }
                                                >
                                                    Kelola Slide
                                                </Button>
                                                <Button
                                                    asChild
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-8 rounded-lg px-2.5 text-xs"
                                                >
                                                    <a
                                                        href={downloadZip.url(
                                                            post.id,
                                                        )}
                                                    >
                                                        <Download className="size-3.5" />
                                                        Download .ZIP
                                                    </a>
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                )}
            </div>

            <IgPostDrawer
                open={drawerOpen}
                onOpenChange={setDrawerOpen}
                post={selectedPost}
                teamMembers={teamMembers}
                defaultScheduledDate={defaultScheduledDate}
                carouselMakerUrl={carouselMakerUrl}
            />
        </>
    );
}

IgSchedulerIndex.layout = {
    breadcrumbs: [
        {
            title: 'IG Scheduler',
            href: igSchedulerIndex(),
        },
    ],
};
