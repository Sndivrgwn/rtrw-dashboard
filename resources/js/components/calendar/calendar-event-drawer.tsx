import { Link, router, useForm } from '@inertiajs/react';
import {
    Calendar,
    Clock,
    ExternalLink,
    MapPin,
    Tag,
    Trash2,
    User,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
    destroy as destroyCalendarEvent,
    store as storeCalendarEvent,
    update as updateCalendarEvent,
} from '@/actions/App/Http/Controllers/CalendarController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import {
    CALENDAR_EVENT_CATEGORY_LABELS,
    CALENDAR_SOURCE_CHIP_CLASSES,
    CALENDAR_SOURCE_DOT_CLASSES,
    CALENDAR_SOURCE_LABELS,
    type CalendarEventCategory,
    type CalendarItem,
} from '@/types/calendar';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    event: CalendarItem | null;
    defaultDate: string | null;
};

type ManualEventFormData = {
    title: string;
    description: string;
    category: CalendarEventCategory;
    starts_at: string;
    ends_at: string;
    all_day: boolean;
    location: string;
};

function toDateTimeLocal(iso: string | null, fallbackDate?: string | null): string {
    if (iso) {
        const date = new Date(iso);
        if (!Number.isNaN(date.getTime())) {
            const pad = (n: number) => String(n).padStart(2, '0');

            return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
        }
    }

    if (fallbackDate) {
        return `${fallbackDate}T09:00`;
    }

    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');

    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T09:00`;
}

function formatReadableDate(dateStr: string): string {
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);

    return new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(date);
}

export function CalendarEventDrawer({
    open,
    onOpenChange,
    event,
    defaultDate,
}: Props) {
    const [confirmingDelete, setConfirmingDelete] = useState(false);

    const isReadOnlyPreview = event !== null && !event.editable;
    const isEditingManual = event !== null && event.editable;

    const form = useForm<ManualEventFormData>({
        title: '',
        description: '',
        category: 'general',
        starts_at: '',
        ends_at: '',
        all_day: false,
        location: '',
    });

    useEffect(() => {
        if (!open) {
            setConfirmingDelete(false);
            return;
        }

        if (event && event.editable) {
            form.setData({
                title: event.title,
                description: event.description ?? '',
                category: event.category ?? 'general',
                starts_at: toDateTimeLocal(event.starts_at),
                ends_at: event.ends_at ? toDateTimeLocal(event.ends_at) : '',
                all_day: event.all_day,
                location: event.location ?? '',
            });
            form.clearErrors();
            return;
        }

        if (!event) {
            form.setData({
                title: '',
                description: '',
                category: 'general',
                starts_at: toDateTimeLocal(null, defaultDate),
                ends_at: '',
                all_day: false,
                location: '',
            });
            form.clearErrors();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, event, defaultDate]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const payload = {
            ...form.data,
            ends_at: form.data.ends_at || null,
            description: form.data.description.trim() || null,
            location: form.data.location.trim() || null,
        };

        form.transform(() => payload);

        if (isEditingManual && event) {
            form.put(updateCalendarEvent.url(event.source_id), {
                preserveScroll: true,
                onSuccess: () => onOpenChange(false),
            });
            return;
        }

        form.post(storeCalendarEvent.url(), {
            preserveScroll: true,
            onSuccess: () => onOpenChange(false),
        });
    };

    const handleDelete = () => {
        if (!isEditingManual || !event) {
            return;
        }

        router.delete(destroyCalendarEvent.url(event.source_id), {
            preserveScroll: true,
            onSuccess: () => onOpenChange(false),
        });
    };

    const getModuleActionLabel = (item: CalendarItem): string => {
        switch (item.source) {
            case 'ig_post':
                return 'Buka di IG Scheduler';
            case 'blog_post':
                return 'Edit Artikel Blog';
            case 'project':
            case 'task':
                return 'Buka di Projects';
            default:
                return 'Buka Detail';
        }
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="flex w-full flex-col gap-0 overflow-y-auto p-0 sm:max-w-lg">
                {isReadOnlyPreview && event ? (
                    <>
                        <SheetHeader className="border-b border-border px-6 py-5 text-left">
                            <div className="mb-2 flex flex-wrap items-center gap-2">
                                <span
                                    className={cn(
                                        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
                                        CALENDAR_SOURCE_CHIP_CLASSES[
                                            event.source
                                        ],
                                    )}
                                >
                                    <span
                                        className={cn(
                                            'size-1.5 rounded-full',
                                            CALENDAR_SOURCE_DOT_CLASSES[
                                                event.source
                                            ],
                                        )}
                                    />
                                    {CALENDAR_SOURCE_LABELS[event.source]}
                                </span>
                                <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                                    {event.status_label}
                                </span>
                            </div>
                            <SheetTitle className="text-lg font-semibold text-foreground">
                                {event.title}
                            </SheetTitle>
                            <SheetDescription className="text-xs text-muted-foreground">
                                {event.subtitle}
                            </SheetDescription>
                        </SheetHeader>

                        <div className="flex flex-1 flex-col gap-5 px-6 py-5">
                            <div className="grid gap-3 rounded-xl border border-border bg-muted/25 p-4 text-sm">
                                <div className="flex items-center gap-2.5 text-foreground">
                                    <Calendar className="size-4 text-muted-foreground" />
                                    <span className="capitalize">
                                        {formatReadableDate(event.date)}
                                    </span>
                                </div>
                                {event.time && (
                                    <div className="flex items-center gap-2.5 text-foreground tabular-nums">
                                        <Clock className="size-4 text-muted-foreground" />
                                        <span>{event.time} WIB</span>
                                    </div>
                                )}
                                <div className="flex items-center gap-2.5 text-foreground">
                                    <Tag className="size-4 text-muted-foreground" />
                                    <span>{event.badge_label}</span>
                                </div>
                                {event.meta.assignee && (
                                    <div className="flex items-center gap-2.5 text-foreground">
                                        <User className="size-4 text-muted-foreground" />
                                        <span>
                                            PIC: {String(event.meta.assignee)}
                                        </span>
                                    </div>
                                )}
                                {event.meta.author && (
                                    <div className="flex items-center gap-2.5 text-foreground">
                                        <User className="size-4 text-muted-foreground" />
                                        <span>
                                            Penulis: {String(event.meta.author)}
                                        </span>
                                    </div>
                                )}
                                {event.location && (
                                    <div className="flex items-center gap-2.5 text-foreground">
                                        <MapPin className="size-4 text-muted-foreground" />
                                        <a
                                            href={event.location}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="truncate text-primary hover:underline"
                                        >
                                            {event.location}
                                        </a>
                                    </div>
                                )}
                            </div>

                            {event.description && (
                                <div className="space-y-1.5">
                                    <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                        Catatan / Ringkasan
                                    </p>
                                    <p className="rounded-xl border border-border bg-card p-3.5 text-sm leading-relaxed whitespace-pre-line text-foreground">
                                        {event.description}
                                    </p>
                                </div>
                            )}

                            <div className="mt-auto flex items-center justify-end gap-2 border-t border-border pt-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => onOpenChange(false)}
                                >
                                    Tutup
                                </Button>
                                {event.url && (
                                    <Button
                                        asChild
                                        className="bg-primary text-primary-foreground hover:bg-[#1D4ED8]"
                                    >
                                        <Link href={event.url} prefetch>
                                            <ExternalLink className="size-4" />
                                            {getModuleActionLabel(event)}
                                        </Link>
                                    </Button>
                                )}
                            </div>
                        </div>
                    </>
                ) : (
                    <>
                        <SheetHeader className="border-b border-border px-6 py-5 text-left">
                            <SheetTitle className="text-lg font-semibold text-foreground">
                                {isEditingManual
                                    ? 'Edit Event Manual'
                                    : 'Tambah Event Manual'}
                            </SheetTitle>
                            <SheetDescription className="text-xs text-muted-foreground">
                                Catat meeting tim, milestone studio, atau agenda
                                rilis di kalender bersama.
                            </SheetDescription>
                        </SheetHeader>

                        <form
                            onSubmit={handleSubmit}
                            className="flex flex-1 flex-col gap-4 px-6 py-5"
                        >
                            <div className="space-y-1.5">
                                <Label htmlFor="cal-title">Judul Event</Label>
                                <Input
                                    id="cal-title"
                                    value={form.data.title}
                                    onChange={(e) =>
                                        form.setData('title', e.target.value)
                                    }
                                    placeholder="Contoh: Weekly Sync Game Dev"
                                    required
                                />
                                <InputError message={form.errors.title} />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="cal-category">Kategori</Label>
                                <Select
                                    value={form.data.category}
                                    onValueChange={(value) =>
                                        form.setData(
                                            'category',
                                            value as CalendarEventCategory,
                                        )
                                    }
                                >
                                    <SelectTrigger id="cal-category">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {(
                                            Object.entries(
                                                CALENDAR_EVENT_CATEGORY_LABELS,
                                            ) as Array<
                                                [CalendarEventCategory, string]
                                            >
                                        ).map(([value, label]) => (
                                            <SelectItem
                                                key={value}
                                                value={value}
                                            >
                                                {label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={form.errors.category} />
                            </div>

                            <div className="flex items-center gap-2 pt-1">
                                <Checkbox
                                    id="cal-all-day"
                                    checked={form.data.all_day}
                                    onCheckedChange={(checked) =>
                                        form.setData(
                                            'all_day',
                                            checked === true,
                                        )
                                    }
                                />
                                <Label
                                    htmlFor="cal-all-day"
                                    className="cursor-pointer text-sm font-normal"
                                >
                                    Sepanjang hari (All-day)
                                </Label>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="cal-starts-at">Mulai</Label>
                                    <Input
                                        id="cal-starts-at"
                                        type={
                                            form.data.all_day
                                                ? 'date'
                                                : 'datetime-local'
                                        }
                                        value={
                                            form.data.all_day
                                                ? form.data.starts_at.slice(
                                                      0,
                                                      10,
                                                  )
                                                : form.data.starts_at
                                        }
                                        onChange={(e) =>
                                            form.setData(
                                                'starts_at',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                    <InputError
                                        message={form.errors.starts_at}
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="cal-ends-at">
                                        Selesai (Opsional)
                                    </Label>
                                    <Input
                                        id="cal-ends-at"
                                        type={
                                            form.data.all_day
                                                ? 'date'
                                                : 'datetime-local'
                                        }
                                        value={
                                            form.data.all_day
                                                ? form.data.ends_at.slice(0, 10)
                                                : form.data.ends_at
                                        }
                                        onChange={(e) =>
                                            form.setData(
                                                'ends_at',
                                                e.target.value,
                                            )
                                        }
                                    />
                                    <InputError message={form.errors.ends_at} />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="cal-location">
                                    Lokasi / Link Meeting (Opsional)
                                </Label>
                                <Input
                                    id="cal-location"
                                    value={form.data.location}
                                    onChange={(e) =>
                                        form.setData('location', e.target.value)
                                    }
                                    placeholder="Discord Voice / Google Meet / Studio"
                                />
                                <InputError message={form.errors.location} />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="cal-description">
                                    Catatan (Opsional)
                                </Label>
                                <textarea
                                    id="cal-description"
                                    rows={4}
                                    value={form.data.description}
                                    onChange={(e) =>
                                        form.setData(
                                            'description',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Agenda pembahasan, peserta, atau catatan penting..."
                                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                />
                                <InputError message={form.errors.description} />
                            </div>

                            <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-4">
                                {isEditingManual ? (
                                    confirmingDelete ? (
                                        <div className="flex items-center gap-2">
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="destructive"
                                                onClick={handleDelete}
                                            >
                                                Ya, Hapus
                                            </Button>
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="ghost"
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
                                            size="sm"
                                            variant="ghost"
                                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                            onClick={() =>
                                                setConfirmingDelete(true)
                                            }
                                        >
                                            <Trash2 className="size-4" />
                                            Hapus
                                        </Button>
                                    )
                                ) : (
                                    <span />
                                )}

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
                                        className="bg-primary text-primary-foreground hover:bg-[#1D4ED8]"
                                    >
                                        {form.processing && <Spinner />}
                                        {isEditingManual
                                            ? 'Simpan Perubahan'
                                            : 'Simpan Event'}
                                    </Button>
                                </div>
                            </div>
                        </form>
                    </>
                )}
            </SheetContent>
        </Sheet>
    );
}
