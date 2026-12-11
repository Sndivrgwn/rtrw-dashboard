import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowUpRight,
    BookOpen,
    Calendar,
    CalendarClock,
    FolderKanban,
    Layers,
} from 'lucide-react';
import {
    MiniSparkline,
    PillarDonutChart,
    WeeklyConsistencyChart,
    type PillarSlice,
    type WeeklyConsistencyPoint,
} from '@/components/dashboard/analytics-charts';
import { StatusBadge } from '@/components/status-badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useInitials } from '@/hooks/use-initials';
import { dashboard } from '@/routes';
import { api as apiDocs } from '@/routes/doc';
import { index as igSchedulerIndex } from '@/routes/ig-scheduler';
import { index as projectsIndex } from '@/routes/projects';
import {
    IG_FORMAT_LABELS,
    IG_STATUS_LABELS,
    type IgPostItem,
    type IgTeamMember,
} from '@/types/ig-post';

type DashboardKpis = {
    scheduledThisWeek: number;
    scheduledTrendPercent: number;
    scheduledSparkline: number[];
    needsReview: number;
    activeProjects: number;
    activeGameProjects: number;
    activeWebProjects: number;
    dueSoonTasks: number;
};

type Props = {
    kpis: DashboardKpis;
    pillarDistribution: PillarSlice[];
    weeklyConsistency: WeeklyConsistencyPoint[];
    upcomingPosts: IgPostItem[];
};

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
            hour: '2-digit',
            minute: '2-digit',
        }).format(date) + ' WIB'
    );
}

export default function Dashboard({
    kpis,
    pillarDistribution,
    weeklyConsistency,
    upcomingPosts,
}: Props) {
    const { auth } = usePage().props;
    const getInitials = useInitials();

    const trendLabel =
        kpis.scheduledTrendPercent > 0
            ? `+${kpis.scheduledTrendPercent}%`
            : `${kpis.scheduledTrendPercent}%`;

    return (
        <>
            <Head title="Dashboard" />

            <div className="flex flex-col gap-6">
                {/* Page Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground">
                            Overview Dashboard
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Selamat datang kembali, {auth.user.name}. Ringkasan
                            operasional &amp; konten RTRw Studio minggu ini.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="h-9 rounded-lg border-border bg-card text-foreground shadow-xs"
                        >
                            <Link href={apiDocs()}>
                                <BookOpen className="size-4" />
                                API Docs
                            </Link>
                        </Button>
                        <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="h-9 rounded-lg border-border bg-card text-foreground shadow-xs"
                        >
                            <Link href={projectsIndex()} prefetch>
                                Projects &amp; Tasks
                            </Link>
                        </Button>
                        <Button
                            asChild
                            size="sm"
                            className="h-9 rounded-lg bg-primary text-primary-foreground shadow-xs hover:bg-[#1D4ED8]"
                        >
                            <Link href={igSchedulerIndex()} prefetch>
                                Open IG Scheduler
                                <ArrowUpRight className="size-4" />
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* 4 KPI Cards */}
                <section
                    className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
                    aria-label="Key metrics"
                >
                    {/* KPI 1: Konten Terjadwal (Minggu Ini) */}
                    <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-xs">
                        <div className="flex items-start justify-between gap-2">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Konten Terjadwal
                                </p>
                                <p className="mt-0.5 text-xs text-muted-foreground/80">
                                    Minggu ini
                                </p>
                            </div>
                            <span className="inline-flex items-center rounded-full bg-status-published-bg px-2 py-0.5 text-[11px] font-semibold text-status-published-fg tabular-nums">
                                {trendLabel}
                            </span>
                        </div>
                        <div className="mt-5 flex items-end justify-between">
                            <span className="text-3xl font-bold tracking-tight text-foreground tabular-nums">
                                {kpis.scheduledThisWeek}
                            </span>
                            <MiniSparkline values={kpis.scheduledSparkline} />
                        </div>
                    </div>

                    {/* KPI 2: Butuh Review */}
                    <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-xs">
                        <div className="flex items-start justify-between gap-2">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Butuh Review
                                </p>
                                <p className="mt-0.5 text-xs text-muted-foreground/80">
                                    Menunggu approval Lead
                                </p>
                            </div>
                            <span className="inline-flex items-center rounded-full bg-status-review-bg px-2 py-0.5 text-[11px] font-medium text-status-review-fg">
                                IG Pipeline
                            </span>
                        </div>
                        <div className="mt-5 flex items-end justify-between">
                            <span className="text-3xl font-bold tracking-tight text-foreground tabular-nums">
                                {kpis.needsReview}
                            </span>
                            <div className="flex size-9 items-center justify-center rounded-lg bg-status-review-bg/60 text-status-review-fg">
                                <CalendarClock
                                    className="size-4.5"
                                    strokeWidth={1.5}
                                />
                            </div>
                        </div>
                    </div>

                    {/* KPI 3: Proyek Aktif */}
                    <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-xs">
                        <div className="flex items-start justify-between gap-2">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Proyek Aktif
                                </p>
                                <p className="mt-0.5 text-xs text-muted-foreground/80">
                                    {kpis.activeGameProjects} Game ·{' '}
                                    {kpis.activeWebProjects} Web Client
                                </p>
                            </div>
                            <span className="inline-flex items-center rounded-full bg-status-scheduled-bg px-2 py-0.5 text-[11px] font-medium text-status-scheduled-fg">
                                Studio Ops
                            </span>
                        </div>
                        <div className="mt-5 flex items-end justify-between">
                            <span className="text-3xl font-bold tracking-tight text-foreground tabular-nums">
                                {kpis.activeProjects}
                            </span>
                            <div className="flex size-9 items-center justify-center rounded-lg bg-status-scheduled-bg/60 text-status-scheduled-fg">
                                <FolderKanban
                                    className="size-4.5"
                                    strokeWidth={1.5}
                                />
                            </div>
                        </div>
                    </div>

                    {/* KPI 4: Task Mendekati Deadline */}
                    <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-xs">
                        <div className="flex items-start justify-between gap-2">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Task Mendekati Deadline
                                </p>
                                <p className="mt-0.5 text-xs text-muted-foreground/80">
                                    Tenggat &lt; 3 hari
                                </p>
                            </div>
                            <span
                                className={
                                    kpis.dueSoonTasks > 0
                                        ? 'inline-flex items-center rounded-full bg-status-review-bg px-2 py-0.5 text-[11px] font-medium text-status-review-fg'
                                        : 'inline-flex items-center rounded-full bg-status-published-bg px-2 py-0.5 text-[11px] font-medium text-status-published-fg'
                                }
                            >
                                {kpis.dueSoonTasks > 0 ? 'Perlu Fokus' : 'Aman'}
                            </span>
                        </div>
                        <div className="mt-5 flex items-end justify-between">
                            <span className="text-3xl font-bold tracking-tight text-foreground tabular-nums">
                                {kpis.dueSoonTasks}
                            </span>
                            <div className="flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                                <AlertCircle
                                    className="size-4.5"
                                    strokeWidth={1.5}
                                />
                            </div>
                        </div>
                    </div>
                </section>

                {/* 2-Column Analytics: Donut Chart + Smooth Line Chart */}
                <section className="grid gap-4 lg:grid-cols-12">
                    <div className="rounded-xl border border-border bg-card p-6 shadow-xs lg:col-span-5">
                        <div className="mb-5">
                            <h2 className="text-base font-semibold text-foreground">
                                Distribusi Pilar Konten IG
                            </h2>
                            <p className="text-xs text-muted-foreground">
                                Proporsi topik konten bulan ini
                            </p>
                        </div>
                        <PillarDonutChart data={pillarDistribution} />
                    </div>

                    <div className="rounded-xl border border-border bg-card p-6 shadow-xs lg:col-span-7">
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <h2 className="text-base font-semibold text-foreground">
                                    Konsistensi Publikasi Mingguan
                                </h2>
                                <p className="text-xs text-muted-foreground">
                                    Konten terjadwal &amp; tayang 6 minggu
                                    terakhir vs target studio
                                </p>
                            </div>
                        </div>
                        <WeeklyConsistencyChart data={weeklyConsistency} />
                    </div>
                </section>

                {/* Recent & Upcoming Posts Table */}
                <section className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
                    <div className="flex items-center justify-between border-b border-border px-6 py-4">
                        <div>
                            <h2 className="text-base font-semibold text-foreground">
                                Recent &amp; Upcoming IG Posts
                            </h2>
                            <p className="text-xs text-muted-foreground">
                                5 jadwal postingan Instagram terdekat RTRw
                                Studio
                            </p>
                        </div>
                        <Link
                            href={igSchedulerIndex()}
                            prefetch
                            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                        >
                            Lihat Semua
                            <ArrowUpRight className="size-3.5" />
                        </Link>
                    </div>

                    {upcomingPosts.length === 0 ? (
                        <div className="px-6 py-10 text-center text-sm text-muted-foreground">
                            Belum ada konten yang dijadwalkan.
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {upcomingPosts.map((post) => {
                                const cover = post.media[0];
                                const pics = [
                                    post.copywriter,
                                    post.designer,
                                ].filter(
                                    (
                                        member,
                                        idx,
                                        arr,
                                    ): member is IgTeamMember =>
                                        member !== null &&
                                        arr.findIndex(
                                            (m) => m?.id === member.id,
                                        ) === idx,
                                );

                                return (
                                    <Link
                                        key={post.id}
                                        href={igSchedulerIndex()}
                                        prefetch
                                        className="flex flex-col justify-between gap-3 px-6 py-3.5 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center"
                                    >
                                        <div className="flex min-w-0 items-center gap-3.5">
                                            <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted">
                                                {cover ? (
                                                    <img
                                                        src={cover.url}
                                                        alt={post.title}
                                                        className="size-full object-cover"
                                                    />
                                                ) : (
                                                    <Layers
                                                        className="size-4 text-muted-foreground"
                                                        strokeWidth={1.5}
                                                    />
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-medium text-foreground">
                                                    {post.title}
                                                </p>
                                                <p className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                                                    <span>
                                                        {
                                                            IG_FORMAT_LABELS[
                                                                post.format
                                                            ]
                                                        }
                                                    </span>
                                                    <span>·</span>
                                                    <span className="inline-flex items-center gap-1 tabular-nums">
                                                        <Calendar className="size-3" />
                                                        {formatScheduledWib(
                                                            post.scheduled_at,
                                                        )}
                                                    </span>
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-end gap-3">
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
                                                            alt={member.name}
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
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
