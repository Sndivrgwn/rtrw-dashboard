import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
    IG_FORMAT_LABELS,
    IG_PILLAR_BADGE_CLASSES,
    type IgPostItem,
} from '@/types/ig-post';

type Props = {
    posts: IgPostItem[];
    onSelectPost: (post: IgPostItem) => void;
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

function formatTimeWib(iso: string | null): string {
    if (!iso) {
        return '';
    }

    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
        return '';
    }

    return new Intl.DateTimeFormat('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
}

export function IgCalendarView({ posts, onSelectPost, onSelectDate }: Props) {
    const [mode, setMode] = useState<CalendarMode>('month');
    const [cursor, setCursor] = useState<Date>(() => new Date());

    const todayKey = useMemo(() => toDateKey(new Date()), []);

    const postsByDate = useMemo(() => {
        const map = new Map<string, IgPostItem[]>();

        for (const post of posts) {
            if (!post.scheduled_at) {
                continue;
            }
            const date = new Date(post.scheduled_at);
            if (Number.isNaN(date.getTime())) {
                continue;
            }
            const key = toDateKey(date);
            const list = map.get(key) ?? [];
            list.push(post);
            map.set(key, list);
        }

        return map;
    }, [posts]);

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

    return (
        <section className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
            {/* Calendar Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5">
                <div className="flex items-center gap-2">
                    <h2 className="min-w-[160px] text-sm font-semibold text-foreground capitalize">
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
                            onClick={() => setCursor(new Date())}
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

                <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-background p-0.5">
                    <button
                        type="button"
                        onClick={() => setMode('month')}
                        className={cn(
                            'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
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
                            'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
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
                        className="px-3 py-2 text-center text-[11px] font-semibold tracking-wide text-muted-foreground uppercase"
                    >
                        {day}
                    </div>
                ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 divide-x divide-y divide-border/70">
                {calendarDays.map((day) => {
                    const key = toDateKey(day);
                    const isToday = key === todayKey;
                    const isCurrentMonth =
                        mode === 'week' || day.getMonth() === cursor.getMonth();
                    const dayPosts = postsByDate.get(key) ?? [];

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
                                mode === 'week' ? 'min-h-[260px]' : 'min-h-[112px]',
                                !isCurrentMonth && 'bg-muted/25 text-muted-foreground/60',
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
                                    title="Tambah jadwal pada tanggal ini"
                                >
                                    <Plus className="size-3.5" />
                                </span>
                            </div>

                            <div className="flex flex-col gap-1">
                                {dayPosts.map((post) => (
                                    <button
                                        key={post.id}
                                        type="button"
                                        onClick={(event) => {
                                            event.stopPropagation();
                                            onSelectPost(post);
                                        }}
                                        className={cn(
                                            'flex w-full flex-col rounded-md px-2 py-1 text-left transition-opacity hover:opacity-85',
                                            IG_PILLAR_BADGE_CLASSES[post.pillar],
                                        )}
                                    >
                                        <span className="truncate text-[11px] font-semibold leading-tight">
                                            {post.title}
                                        </span>
                                        <span className="mt-0.5 flex items-center justify-between text-[10px] opacity-80 tabular-nums">
                                            <span>
                                                {IG_FORMAT_LABELS[post.format]}
                                            </span>
                                            <span>
                                                {formatTimeWib(
                                                    post.scheduled_at,
                                                )}
                                            </span>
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
