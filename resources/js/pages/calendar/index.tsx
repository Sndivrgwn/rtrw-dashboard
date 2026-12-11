import { Head, router } from '@inertiajs/react';
import { CalendarDays, Plus, Search } from 'lucide-react';
import { useState } from 'react';
import { CalendarEventDrawer } from '@/components/calendar/calendar-event-drawer';
import { StudioCalendarView } from '@/components/calendar/studio-calendar-view';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { index as calendarIndex } from '@/routes/calendar';
import {
    CALENDAR_PRESET_OPTIONS,
    CALENDAR_SOURCE_DOT_CLASSES,
    CALENDAR_SOURCE_LABELS,
    CALENDAR_SOURCE_ORDER,
    type CalendarCounts,
    type CalendarFilters,
    type CalendarItem,
    type CalendarPreset,
    type CalendarSource,
} from '@/types/calendar';

type Props = {
    events: CalendarItem[];
    counts: CalendarCounts;
    filters: CalendarFilters;
};

export default function CalendarIndex({ events, counts, filters }: Props) {
    const [searchQuery, setSearchQuery] = useState(filters.search);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState<CalendarItem | null>(
        null,
    );
    const [defaultDate, setDefaultDate] = useState<string | null>(null);

    const navigateWithFilters = (next: {
        preset?: CalendarPreset;
        sources?: CalendarSource[];
        search?: string;
    }) => {
        const query: Record<string, string> = {};
        const nextSearch = (next.search ?? searchQuery).trim();

        if (next.sources && next.sources.length > 0) {
            if (next.sources.length < CALENDAR_SOURCE_ORDER.length) {
                query.sources = next.sources.join(',');
            }
        } else if (next.preset && next.preset !== 'all') {
            query.preset = next.preset;
        }

        if (nextSearch !== '') {
            query.search = nextSearch;
        }

        router.get(calendarIndex.url({ query }), {}, {
            only: ['events', 'counts', 'filters'],
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const handleSelectPreset = (preset: Exclude<CalendarPreset, 'custom'>) => {
        navigateWithFilters({ preset });
    };

    const handleToggleSource = (source: CalendarSource) => {
        const exists = filters.sources.includes(source);
        const nextSources = exists
            ? filters.sources.filter((item) => item !== source)
            : [...filters.sources, source];

        if (nextSources.length === 0) {
            return;
        }

        navigateWithFilters({ sources: nextSources });
    };

    const openCreateDrawer = (dateIso: string | null = null) => {
        setSelectedEvent(null);
        setDefaultDate(dateIso);
        setDrawerOpen(true);
    };

    const openEventDrawer = (event: CalendarItem) => {
        setSelectedEvent(event);
        setDefaultDate(null);
        setDrawerOpen(true);
    };

    return (
        <>
            <Head title="Kalender Studio" />

            <div className="flex flex-col gap-6">
                {/* Page Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <div className="flex items-center gap-2 text-xs font-medium text-primary">
                            <CalendarDays className="size-4" />
                            <span>Master Schedule</span>
                        </div>
                        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
                            Kalender Studio
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Semua jadwal konten IG, publikasi blog, tenggat
                            proyek &amp; task, serta event manual tim dalam satu
                            tempat.
                        </p>
                    </div>

                    <Button
                        type="button"
                        onClick={() => openCreateDrawer()}
                        className="h-9 shrink-0 rounded-lg bg-primary px-3.5 text-sm font-medium text-primary-foreground shadow-xs hover:bg-[#1D4ED8]"
                    >
                        <Plus className="size-4" />
                        Event Manual
                    </Button>
                </div>

                {/* Filter Bar: Presets + Source Chips + Search */}
                <section className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3.5 shadow-xs">
                    <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
                        {/* Preset Segmented Control */}
                        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-border bg-background p-1">
                            {CALENDAR_PRESET_OPTIONS.map((option) => {
                                const active = filters.preset === option.key;

                                return (
                                    <button
                                        key={option.key}
                                        type="button"
                                        onClick={() =>
                                            handleSelectPreset(option.key)
                                        }
                                        className={cn(
                                            'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                                            active
                                                ? 'bg-card font-semibold text-foreground shadow-xs'
                                                : 'text-muted-foreground hover:text-foreground',
                                        )}
                                    >
                                        {option.label}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Search Input */}
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                navigateWithFilters({
                                    sources: filters.sources,
                                    search: searchQuery,
                                });
                            }}
                            className="relative w-full lg:w-72"
                        >
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari judul jadwal atau event..."
                                className="h-9 rounded-lg pl-9 text-sm"
                            />
                        </form>
                    </div>

                    {/* Individual Source Toggle Chips */}
                    <div className="flex flex-wrap items-center gap-2 border-t border-border/70 pt-3">
                        <span className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                            Sumber:
                        </span>
                        {CALENDAR_SOURCE_ORDER.map((source) => {
                            const active = filters.sources.includes(source);

                            return (
                                <button
                                    key={source}
                                    type="button"
                                    onClick={() => handleToggleSource(source)}
                                    aria-pressed={active}
                                    className={cn(
                                        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-all',
                                        active
                                            ? 'border-border bg-card text-foreground shadow-2xs'
                                            : 'border-transparent bg-muted/50 text-muted-foreground opacity-60 hover:opacity-100',
                                    )}
                                >
                                    <span
                                        className={cn(
                                            'size-2 rounded-full',
                                            CALENDAR_SOURCE_DOT_CLASSES[source],
                                        )}
                                    />
                                    <span>
                                        {CALENDAR_SOURCE_LABELS[source]}
                                    </span>
                                    <span className="rounded-full bg-muted px-1.5 py-0.2 text-[10px] font-semibold text-muted-foreground tabular-nums">
                                        {counts[source]}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </section>

                {/* Calendar Grid */}
                <StudioCalendarView
                    events={events}
                    onSelectEvent={openEventDrawer}
                    onSelectDate={(dateIso) => openCreateDrawer(dateIso)}
                />
            </div>

            <CalendarEventDrawer
                open={drawerOpen}
                onOpenChange={setDrawerOpen}
                event={selectedEvent}
                defaultDate={defaultDate}
            />
        </>
    );
}

CalendarIndex.layout = {
    breadcrumbs: [
        {
            title: 'Kalender',
            href: calendarIndex(),
        },
    ],
};
