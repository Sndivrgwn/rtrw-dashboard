import { Link, router, usePage } from '@inertiajs/react';
import {
    BookOpen,
    CalendarDays,
    CalendarRange,
    FolderKanban,
    LayoutGrid,
    LogOut,
    Menu,
    Newspaper,
    Plus,
    Search,
    Settings,
    Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import AppLogo from '@/components/app-logo';
import AppLogoIcon from '@/components/app-logo-icon';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { UserMenuContent } from '@/components/user-menu-content';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { useFlashToast } from '@/hooks/use-flash-toast';
import { useInitials } from '@/hooks/use-initials';
import { cn } from '@/lib/utils';
import { dashboard, logout } from '@/routes';
import { index as calendarIndex } from '@/routes/calendar';
import { index as postsIndex } from '@/routes/dashboard/posts';
import { api as apiDocs } from '@/routes/doc';
import { index as igSchedulerIndex } from '@/routes/ig-scheduler';
import { edit as profileEdit } from '@/routes/profile';
import { index as projectsIndex } from '@/routes/projects';
import { index as teamIndex } from '@/routes/team';
import type { AppLayoutProps, NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
    },
    {
        title: 'Kalender',
        href: calendarIndex(),
        icon: CalendarDays,
    },
    {
        title: 'Blog & Berita',
        href: postsIndex(),
        icon: Newspaper,
    },
    {
        title: 'IG Scheduler',
        href: igSchedulerIndex(),
        icon: CalendarRange,
    },
    {
        title: 'Projects',
        href: projectsIndex(),
        icon: FolderKanban,
    },
    {
        title: 'Team',
        href: teamIndex(),
        icon: Users,
    },
    {
        title: 'API Docs',
        href: apiDocs(),
        icon: BookOpen,
    },
];

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {
    useFlashToast();

    const { auth, branding } = usePage().props;
    const { isCurrentUrl, isCurrentOrParentUrl } = useCurrentUrl();
    const getInitials = useInitials();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const isNavItemActive = (item: NavItem) => {
        if (item.title === 'Dashboard') {
            return isCurrentUrl(item.href);
        }

        return isCurrentOrParentUrl(item.href);
    };

    useEffect(() => {
        if (!branding?.favicon_url) {
            return;
        }

        let link = document.querySelector<HTMLLinkElement>(
            'link[rel="icon"][data-dynamic-favicon]',
        );

        if (!link) {
            link = document.createElement('link');
            link.rel = 'icon';
            link.setAttribute('data-dynamic-favicon', 'true');
            document.head.appendChild(link);
        }

        link.href = branding.favicon_url;
    }, [branding?.favicon_url]);

    const isSettingsActive =
        isCurrentUrl(profileEdit()) ||
        (typeof window !== 'undefined' &&
            window.location.pathname.startsWith('/settings'));

    return (
        <div className="flex min-h-svh w-full bg-background text-foreground">
            {/* Slim Icon-Only Left Sidebar (64px) - Desktop */}
            <aside className="sticky top-0 z-30 hidden h-svh w-16 shrink-0 flex-col items-center justify-between border-r border-sidebar-border bg-sidebar py-4 md:flex">
                <div className="flex flex-col items-center gap-6">
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Link
                                href={dashboard()}
                                prefetch
                                cacheFor="60s"
                                className="flex size-10 items-center justify-center rounded-xl transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                aria-label="RTRw Studio Dashboard"
                            >
                                <AppLogoIcon className="size-9 text-primary" />
                            </Link>
                        </TooltipTrigger>
                        <TooltipContent side="right" sideOffset={10}>
                            RTRw Studio
                        </TooltipContent>
                    </Tooltip>

                    <nav
                        className="flex flex-col items-center gap-2"
                        aria-label="Primary navigation"
                    >
                        {mainNavItems.map((item) => {
                            const active = isNavItemActive(item);

                            return (
                                <Tooltip key={item.title}>
                                    <TooltipTrigger asChild>
                                        <Link
                                            href={item.href}
                                            prefetch={
                                                auth.user
                                                    ? ['hover', 'mount']
                                                    : false
                                            }
                                            cacheFor="120s"
                                            aria-label={item.title}
                                            aria-current={
                                                active ? 'page' : undefined
                                            }
                                            className={cn(
                                                'relative flex size-10 items-center justify-center rounded-xl transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                                                active
                                                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                                                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                                            )}
                                        >
                                            {active && (
                                                <span className="absolute -left-3 h-5 w-1 rounded-r-full bg-primary" />
                                            )}
                                            {item.icon && (
                                                <item.icon
                                                    className="size-5"
                                                    strokeWidth={1.5}
                                                />
                                            )}
                                        </Link>
                                    </TooltipTrigger>
                                    <TooltipContent
                                        side="right"
                                        sideOffset={10}
                                    >
                                        {item.title}
                                    </TooltipContent>
                                </Tooltip>
                            );
                        })}
                    </nav>
                </div>

                {/* Bottom Controls: Settings + User Avatar */}
                <div className="flex flex-col items-center gap-3">
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Link
                                href={profileEdit()}
                                prefetch
                                aria-label="Settings"
                                className={cn(
                                    'flex size-10 items-center justify-center rounded-xl transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                                    isSettingsActive
                                        ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                                        : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                                )}
                            >
                                <Settings
                                    className="size-5"
                                    strokeWidth={1.5}
                                />
                            </Link>
                        </TooltipTrigger>
                        <TooltipContent side="right" sideOffset={10}>
                            Settings
                        </TooltipContent>
                    </Tooltip>

                    {auth.user && (
                        <DropdownMenu>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <DropdownMenuTrigger asChild>
                                        <button
                                            type="button"
                                            className="rounded-full ring-2 ring-transparent transition-all hover:ring-primary/30 focus-visible:ring-ring focus-visible:outline-none"
                                            aria-label="User menu"
                                            data-test="sidebar-menu-button"
                                        >
                                            <Avatar className="size-9 border border-border">
                                                <AvatarImage
                                                    src={
                                                        auth.user.avatar_path ??
                                                        auth.user.avatar
                                                    }
                                                    alt={auth.user.name}
                                                />
                                                <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                                                    {getInitials(
                                                        auth.user.name,
                                                    )}
                                                </AvatarFallback>
                                            </Avatar>
                                        </button>
                                    </DropdownMenuTrigger>
                                </TooltipTrigger>
                                <TooltipContent side="right" sideOffset={10}>
                                    {auth.user.name}
                                </TooltipContent>
                            </Tooltip>
                            <DropdownMenuContent
                                className="w-56 rounded-xl"
                                side="right"
                                align="end"
                                sideOffset={12}
                            >
                                <UserMenuContent user={auth.user} />
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}
                </div>
            </aside>

            {/* Main Content Column */}
            <div className="flex min-w-0 flex-1 flex-col">
                {/* Top Header */}
                <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border bg-card px-4 md:px-8">
                    <div className="flex min-w-0 items-center gap-3">
                        {/* Mobile Sidebar Sheet */}
                        <Sheet
                            open={mobileMenuOpen}
                            onOpenChange={setMobileMenuOpen}
                        >
                            <SheetTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="md:hidden"
                                    aria-label="Open navigation menu"
                                >
                                    <Menu className="size-5" strokeWidth={1.5} />
                                </Button>
                            </SheetTrigger>
                            <SheetContent
                                side="left"
                                className="flex w-72 flex-col justify-between p-0"
                            >
                                <div>
                                    <SheetHeader className="border-b border-border px-5 py-4 text-left">
                                        <SheetTitle>
                                            <AppLogo />
                                        </SheetTitle>
                                    </SheetHeader>
                                    <nav
                                        className="flex flex-col gap-1 p-3"
                                        aria-label="Mobile navigation"
                                    >
                                        {mainNavItems.map((item) => {
                                            const active =
                                                isNavItemActive(item);

                                            return (
                                                <Link
                                                    key={item.title}
                                                    href={item.href}
                                                    prefetch
                                                    onClick={() =>
                                                        setMobileMenuOpen(false)
                                                    }
                                                    className={cn(
                                                        'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                                                        active
                                                            ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                                                            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                                                    )}
                                                >
                                                    {item.icon && (
                                                        <item.icon
                                                            className="size-4.5"
                                                            strokeWidth={1.5}
                                                        />
                                                    )}
                                                    <span>{item.title}</span>
                                                </Link>
                                            );
                                        })}
                                    </nav>
                                </div>
                                <div className="space-y-1 border-t border-border p-3">
                                    {auth.user && (
                                        <div className="mb-2 flex items-center gap-2.5 rounded-lg bg-muted/50 px-3 py-2">
                                            <Avatar className="size-8 border border-border">
                                                <AvatarImage
                                                    src={
                                                        auth.user.avatar_path ??
                                                        auth.user.avatar
                                                    }
                                                    alt={auth.user.name}
                                                />
                                                <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                                                    {getInitials(
                                                        auth.user.name,
                                                    )}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-xs font-semibold text-foreground">
                                                    {auth.user.name}
                                                </p>
                                                <p className="truncate text-[11px] text-muted-foreground">
                                                    {auth.user.email}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                    <Link
                                        href={profileEdit()}
                                        prefetch
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                    >
                                        <Settings
                                            className="size-4.5"
                                            strokeWidth={1.5}
                                        />
                                        <span>Settings</span>
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setMobileMenuOpen(false);
                                            router.flushAll();
                                            router.post(logout.url());
                                        }}
                                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-destructive"
                                    >
                                        <LogOut
                                            className="size-4.5"
                                            strokeWidth={1.5}
                                        />
                                        <span>Log out</span>
                                    </button>
                                </div>
                            </SheetContent>
                        </Sheet>

                        <Breadcrumbs breadcrumbs={breadcrumbs} />
                    </div>

                    <div className="flex items-center gap-2.5">
                        {/* Lightweight Global Search Trigger (Cmd+K) */}
                        <button
                            type="button"
                            className="hidden h-9 w-56 items-center justify-between rounded-lg border border-border bg-background px-3 text-sm text-muted-foreground transition-colors hover:border-slate-300 hover:text-foreground lg:flex dark:hover:border-slate-600"
                            aria-label="Search studio"
                        >
                            <span className="flex items-center gap-2">
                                <Search className="size-4" strokeWidth={1.5} />
                                <span>Search studio...</span>
                            </span>
                            <kbd className="rounded border border-border bg-card px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                                ⌘K
                            </kbd>
                        </button>

                        {/* Primary CTA */}
                        <Button
                            asChild
                            size="sm"
                            className="h-9 shrink-0 rounded-lg bg-primary px-2.5 font-medium text-primary-foreground shadow-xs hover:bg-[#1D4ED8] sm:px-3.5"
                        >
                            <Link href={igSchedulerIndex()} prefetch>
                                <Plus className="size-4" strokeWidth={2} />
                                <span className="hidden sm:inline">
                                    Create Post
                                </span>
                                <span className="sm:hidden">Post</span>
                            </Link>
                        </Button>
                    </div>
                </header>

                {/* Page Content */}
                <main className="mx-auto flex w-full min-w-0 max-w-7xl flex-1 flex-col px-4 py-6 md:px-8 md:py-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
