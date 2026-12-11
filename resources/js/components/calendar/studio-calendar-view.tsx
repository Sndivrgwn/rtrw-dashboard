import { Calendar, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
    CALENDAR_SOURCE_CHIP_CLASSES,
    CALENDAR_SOURCE_DOT_CLASSES,
    CALENDAR_SOURCE_LABELS,
    type CalendarItem,
} from '@/types/calendar';

type Props = {
    events: CalendarItem[];
    onSelectEvent: (event: CalendarItem) => void;
    onSelectDate: (dateIso: string) => void;
};

type CalendarMode = 'month' | 'week';

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function toDateKey(date: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');

    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function getMondayStart(date: Date): Date {
    const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const day = copy.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    copy.setDate(copy.getDate() + diff);

    return copy;
}

function formatLongDate(dateKey: string): string {
    const [year, month, day] = dateKey.split('-').map(Number);
    const date = new Date(year, month - 1, day);

    return new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
    }).format(date);
}

export function StudioCalendarView({
    events,
    onSelectEvent,
    onSelectDate,
}: Props) {
    const todayKey = useMemo(() => toDateKey(new Date()), []);
    const [mode, setMode] = useState<CalendarMode>('month');
    const [cursor, setCursor] = useState<Date>(() => new Date());
    const [selectedMobileDate, setSelectedMobileDate] =
        useState<string>(todayKey);

    const eventsByDate = useMemo(() => {
        const map = new Map<string, CalendarItem[]>();

        for (const item of events) {
            if (!item.date) {
                continue;
            }
            const list = map.get(item.date) ?? [];
            list.push(item);
            map.set(item.date, list);
        }

        return map;
    }, [events]);

    const calendarDays = useMemo(() => {
        if (mode === 'week') {
            const start = getMondayStart(cursor);

            return Array.from({ length: 7 }, (_, i) => {
                const d = new Date(start);
                d.setDate(start.getDate() + i);

                return d;
            });
        }

        const firstOfMonth = new Date(
            cursor.getFullYear(),
            cursor.getMonth(),
            1,
        );
        const gridStart = getMondayStart(firstOfMonth);

        return Array.from({ length: 42 }, (_, i) => {
            const d = new Date(gridStart);
            d.setDate(gridStart.getDate() + i);

            return d;
        });
    }, [cursor, mode]);

    const periodLabel = useMemo(() => {
        if (mode === 'week') {
            const first = calendarDays[0];
            const last = calendarDays[6];
            const fmt = new Intl.DateTimeFormat('id-ID', {
                day: 'numeric',
                month: 'short',
            });

            return `${fmt.format(first)} – ${fmt.format(last)} ${last.getFullYear()}`;
        }

        return new Intl.DateTimeFormat('id-ID', {
            month: 'long',
            year: 'numeric',
        }).format(cursor);
    }, [calendarDays, cursor, mode]);

    const navigate = (direction: -1 | 1) => {
        setCursor((prev) => {
            const next = new Date(prev);
            if (mode === 'week') {
                next.setDate(prev.getDate() + direction * 7);
            } else {
                next.setMonth(prev.getMonth() + direction);
            }

            return next;
        });
    };

    const selectedDayEvents = eventsByDate.get(selectedMobileDate) ?? [];

    return (
        <section className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
            {/* Calendar Toolbar */}
            <div className="flex flex-col gap-3 border-b border-border px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between md:px-5">
                <div className="flex items-center justify-between gap-2 sm:justify-start">
                    <h2 className="text-sm font-semibold text-foreground capitalize sm:min-w-[160px]">
                        {periodLabel}
                    </h2>
                    <div className="flex items-center gap-1">
                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            className="size-8 rounded-lg"
                            onClick={() => navigate(-1)}
                            aria-label="Sebelumnya"
                        >
                            <ChevronLeft className="size-4" />
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-8 rounded-lg px-2.5 text-xs"
                            onClick={() => {
                                setCursor(new Date());
                                setSelectedMobileDate(todayKey);
                            }}
                        >
                            Hari Ini
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            className="size-8 rounded-lg"
                            onClick={() => navigate(1)}
                            aria-label="Berikutnya"
                        >
                            <ChevronRight className="size-4" />
                        </Button>
                    </div>
                </div>

                {/* Month/Week switcher */}
                <div className="inline-flex w-full items-center gap-1 rounded-lg border border-border bg-background p-0.5 sm:w-auto">
                    <button
                        type="button"
                        onClick={() => setMode('month')}
                        className={cn(
                            'flex-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors sm:flex-none',
                            mode === 'month'
                                ? 'bg-card font-semibold text-foreground shadow-xs'
                                : 'text-muted-foreground hover:text-foreground',
                        )}
                    >
                        Bulanan
                    </button>
                    <button
                        type="button"
                        onClick={() => setMode('week')}
                        className={cn(
                            'flex-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors sm:flex-none',
                            mode === 'week'
                                ? 'bg-card font-semibold text-foreground shadow-xs'
                                : 'text-muted-foreground hover:text-foreground',
                        )}
                    >
                        Mingguan
                    </button>
                </div>
            </div>

            {/* Weekday Header */}
            <div className="grid grid-cols-7 border-b border-border bg-muted/40">
                {WEEKDAYS.map((day) => (
                    <div
                        key={day}
                        className="px-1 py-2 text-center text-[11px] font-semibold tracking-wide text-muted-foreground uppercase md:px-3"
                    >
                        {day}
                    </div>
                ))}
            </div>

            {/* MOBILE VIEW: Compact Interactive Date Grid + Selected Day Agenda */}
            <div className="md:hidden">
                <div className="grid grid-cols-7 gap-y-1 p-2">
                    {calendarDays.map((day) => {
                        const key = toDateKey(day);
                        const isToday = key === todayKey;
                        const isSelected = key === selectedMobileDate;
                        const isCurrentMonth =
                            mode === 'week' ||
                            day.getMonth() === cursor.getMonth();
                        const dayEvents = eventsByDate.get(key) ?? [];

                        return (
                            <button
                                key={key}
                                type="button"
                                onClick={() => setSelectedMobileDate(key)}
                                className={cn(
                                    'flex h-11 flex-col items-center justify-center gap-1 rounded-lg transition-colors',
                                    isSelected
                                        ? 'bg-primary text-primary-foreground'
                                        : isToday
                                          ? 'bg-primary/10 font-semibold text-primary'
                                          : isCurrentMonth
                                            ? 'text-foreground hover:bg-muted'
                                            : 'text-muted-foreground/45',
                                )}
                            >
                                <span className="text-xs font-medium tabular-nums">
                                    {day.getDate()}
                                </span>
                                <span className="flex h-1.5 items-center gap-0.5">
                                    {dayEvents.slice(0, 3).map((item) => (
                                        <span
                                            key={item.id}
                                            className={cn(
                                                'size-1.5 rounded-full',
                                                isSelected
                                                    ? 'bg-white'
                                                    : CALENDAR_SOURCE_DOT_CLASSES[
                                                          item.source
                                                      ],
                                            )}
                                        />
                                    ))}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Selected Day Agenda Panel */}
                <div className="border-t border-border bg-muted/20 p-4">
                    <div className="mb-3 flex items-center justify-between gap-2">
                        <div>
                            <p className="text-xs font-semibold text-foreground capitalize">
                                {formatLongDate(selectedMobileDate)}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                                {selectedDayEvents.length} agenda
                            </p>
                        </div>
                        <Button
                            type="button"
                            size="sm"
                            onClick={() => onSelectDate(selectedMobileDate)}
                            className="h-8 rounded-lg bg-primary px-3 text-xs text-primary-foreground hover:bg-[#1D4ED8]"
                        >
                            <Plus className="size-3.5" />
                            Event
                        </Button>
                    </div>

                    {selectedDayEvents.length === 0 ? (
                        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card px-4 py-6 text-center">
                            <Calendar
                                className="size-5 text-muted-foreground"
                                strokeWidth={1.5}
                            />
                            <p className="mt-2 text-xs text-muted-foreground">
                                Belum ada agenda di tanggal ini.
                            </p>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-2">
                            {selectedDayEvents.map((item) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => onSelectEvent(item)}
                                    className="flex flex-col gap-2 rounded-xl border border-border bg-card p-3 text-left shadow-xs transition-colors active:bg-muted/50"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span
                                            className={cn(
                                                'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-medium',
                                                CALENDAR_SOURCE_CHIP_CLASSES[
                                                    item.source
                                                ],
                                            )}
                                        >
                                            <span
                                                className={cn(
                                                    'size-1.5 rounded-full',
                                                    CALENDAR_SOURCE_DOT_CLASSES[
                                                        item.source
                                                    ],
                                                )}
                                            />
                                            {
                                                CALENDAR_SOURCE_LABELS[
                                                    item.source
                                                ]
                                            }
                                        </span>
                                        <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                                            {item.status_label}
                                        </span>
                                    </div>
                                    <p className="text-sm font-semibold text-foreground">
                                        {item.title}
                                    </p>
                                    <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
                                        <span className="truncate">
                                            {item.subtitle}
                                        </span>
                                        {item.time && (
                                            <span className="shrink-0">
                                                {item.time} WIB
                                            </span>
                                        )}
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* DESKTOP VIEW: Full 7-Column Calendar Grid */}
            <div className="hidden grid-cols-7 divide-x divide-y divide-border/70 md:grid">
                {calendarDays.map((day) => {
                    const key = toDateKey(day);
                    const isToday = key === todayKey;
                    const isCurrentMonth =
                        mode === 'week' || day.getMonth() === cursor.getMonth();
                    const dayEvents = eventsByDate.get(key) ?? [];

                    return (
                        <div
                            key={key}
                            onClick={() => onSelectDate(key)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(event) => {
                                if (event.key === 'Enter') {
                                    onSelectDate(key);
                                }
                            }}
                            className={cn(
                                'group flex cursor-pointer flex-col gap-1.5 p-2 transition-colors hover:bg-muted/40',
                                mode === 'week'
                                    ? 'min-h-[280px]'
                                    : 'min-h-[120px]',
                                !isCurrentMonth &&
                                    'bg-muted/25 text-muted-foreground/60',
                            )}
                        >
                            <div className="flex items-center justify-between">
                                <span
                                    className={cn(
                                        'inline-flex size-6 items-center justify-center rounded-full text-xs font-medium tabular-nums',
                                        isToday
                                            ? 'bg-primary font-semibold text-primary-foreground'
                                            : isCurrentMonth
                                              ? 'text-foreground'
                                              : 'text-muted-foreground/60',
                                    )}
                                >
                                    {day.getDate()}
                                </span>
                                <span
                                    className="flex size-5 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:bg-muted hover:text-foreground"
                                    title="Tambah event pada tanggal ini"
                                >
                                    <Plus className="size-3.5" />
                                </span>
                            </div>

                            <div className="flex flex-col gap-1">
                                {dayEvents.map((item) => (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={(event) => {
                                            event.stopPropagation();
                                            onSelectEvent(item);
                                        }}
                                        className={cn(
                                            'flex w-full flex-col rounded-md px-2 py-1 text-left transition-opacity hover:opacity-85',
                                            CALENDAR_SOURCE_CHIP_CLASSES[
                                                item.source
                                            ],
                                        )}
                                    >
                                        <span className="flex items-center gap-1.5 truncate text-[11px] leading-tight font-semibold">
                                            <span
                                                className={cn(
                                                    'size-1.5 shrink-0 rounded-full',
                                                    CALENDAR_SOURCE_DOT_CLASSES[
                                                        item.source
                                                    ],
                                                )}
                                            />
                                            <span className="truncate">
                                                {item.title}
                                            </span>
                                        </span>
                                        <span className="mt-0.5 flex items-center justify-between gap-1 text-[10px] opacity-80 tabular-nums">
                                            <span className="truncate">
                                                {
                                                    CALENDAR_SOURCE_LABELS[
                                                        item.source
                                                    ]
                                                }
                                            </span>
                                            {item.time && (
                                                <span className="shrink-0">
                                                    {item.time}
                                                </span>
                                            )}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
