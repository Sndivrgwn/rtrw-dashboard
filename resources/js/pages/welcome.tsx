import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    CalendarRange,
    FolderKanban,
    ShieldCheck,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { dashboard, login } from '@/routes';
import { index as blogIndex } from '@/routes/blog';

const highlights = [
    {
        title: 'IG Content Scheduler',
        description:
            'Plan carousels, track caption readiness, and keep weekly Instagram publishing consistent.',
        icon: CalendarRange,
    },
    {
        title: 'Studio Projects & Tasks',
        description:
            'Monitor active Game Dev and Web Client milestones with clear team ownership.',
        icon: FolderKanban,
    },
    {
        title: 'Internal RBAC Access',
        description:
            'Private workspace for the 5-person RTRw Studio core team with Lead approval controls.',
        icon: ShieldCheck,
    },
];

export default function Welcome() {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="RTRw Studio Internal Dashboard" />

            <div className="flex min-h-svh flex-col bg-background text-foreground">
                <header className="border-b border-border bg-card">
                    <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
                        <AppLogo />
                        <div className="flex items-center gap-2.5">
                            <Button
                                asChild
                                variant="ghost"
                                size="sm"
                                className="rounded-lg text-muted-foreground hover:text-foreground"
                            >
                                <Link href={blogIndex()}>Blog &amp; Berita</Link>
                            </Button>
                            {auth.user ? (
                                <Button
                                    asChild
                                    size="sm"
                                    className="rounded-lg bg-primary text-primary-foreground hover:bg-[#1D4ED8]"
                                >
                                    <Link href={dashboard()}>
                                        Open Dashboard
                                        <ArrowRight className="size-4" />
                                    </Link>
                                </Button>
                            ) : (
                                <Button
                                    asChild
                                    size="sm"
                                    className="rounded-lg bg-primary text-primary-foreground hover:bg-[#1D4ED8]"
                                >
                                    <Link href={login()}>
                                        Team Sign In
                                        <ArrowRight className="size-4" />
                                    </Link>
                                </Button>
                            )}
                        </div>
                    </div>
                </header>

                <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-6 py-16">
                    <div className="max-w-2xl">
                        <StatusBadge
                            status="scheduled"
                            label="RTRw Studio · Internal Ops"
                        />
                        <h1 className="mt-5 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                            One clean control center for RTRw Studio.
                        </h1>
                        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                            Centralize Instagram content scheduling, carousel
                            asset prep, active game &amp; web client projects,
                            and daily team tasks in a fast, distraction-free
                            workspace.
                        </p>

                        <div className="mt-8 flex flex-wrap items-center gap-3">
                            <Button
                                asChild
                                size="lg"
                                className="rounded-lg bg-primary px-6 text-primary-foreground shadow-xs hover:bg-[#1D4ED8]"
                            >
                                <Link href={auth.user ? dashboard() : login()}>
                                    {auth.user
                                        ? 'Go to Dashboard'
                                        : 'Sign in to Workspace'}
                                    <ArrowRight className="size-4" />
                                </Link>
                            </Button>
                        </div>
                    </div>

                    <div className="mt-14 grid gap-4 md:grid-cols-3">
                        {highlights.map((item) => (
                            <div
                                key={item.title}
                                className="rounded-xl border border-border bg-card p-6 shadow-xs"
                            >
                                <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                    <item.icon
                                        className="size-5"
                                        strokeWidth={1.5}
                                    />
                                </div>
                                <h2 className="mt-4 text-sm font-semibold text-foreground">
                                    {item.title}
                                </h2>
                                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                                    {item.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </main>
            </div>
        </>
    );
}
