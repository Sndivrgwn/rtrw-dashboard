import { Head, router, useForm, usePage } from '@inertiajs/react';
import {
    BellRing,
    Copy,
    Eye,
    EyeOff,
    Image as ImageIcon,
    KeyRound,
    Pencil,
    Plus,
    RefreshCw,
    RotateCcw,
    Send,
    ShieldCheck,
    Terminal,
    Upload,
    Users,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import {
    rotateIntegrationToken,
    testWebhook,
    update as updateWebhooks,
    updateBranding,
} from '@/actions/App/Http/Controllers/StudioSettingController';
import AppLogoIcon from '@/components/app-logo-icon';
import InputError from '@/components/input-error';
import { StatusBadge } from '@/components/status-badge';
import { TeamMemberDrawer } from '@/components/team/team-member-drawer';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useClipboard } from '@/hooks/use-clipboard';
import { useInitials } from '@/hooks/use-initials';
import { cn } from '@/lib/utils';
import { index as teamIndex } from '@/routes/team';
import type { UserDivision } from '@/types/auth';
import type { IgTeamMember } from '@/types/ig-post';

type StudioSettingsData = {
    discord_webhook_url: string | null;
    whatsapp_webhook_url: string | null;
    reminders_enabled: boolean;
    reminder_lead_minutes: number;
    carousel_maker_url: string | null;
    integration_api_token: string | null;
};

type Props = {
    members: IgTeamMember[];
    studioSettings: StudioSettingsData;
    integrationBaseUrl: string;
    canManageTeam: boolean;
};

type TeamTab = 'directory' | 'webhooks' | 'branding';

const DIVISION_LABELS: Record<UserDivision, string> = {
    game_dev: 'Game Dev',
    web_dev: 'Web Dev',
    '2d_art': '2D Art',
    marketing: 'Marketing',
};

const DIVISION_BADGE_CLASSES: Record<UserDivision, string> = {
    game_dev:
        'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
    web_dev: 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
    '2d_art':
        'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
    marketing:
        'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
};

export default function TeamIndex({
    members,
    studioSettings,
    integrationBaseUrl,
    canManageTeam,
}: Props) {
    const { auth, branding } = usePage().props;
    const getInitials = useInitials();
    const [, copy] = useClipboard();

    const [activeTab, setActiveTab] = useState<TeamTab>('directory');
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [editingMember, setEditingMember] = useState<IgTeamMember | null>(
        null,
    );
    const [testingWebhook, setTestingWebhook] = useState(false);
    const [rotatingToken, setRotatingToken] = useState(false);
    const [showToken, setShowToken] = useState(false);

    const logoInputRef = useRef<HTMLInputElement | null>(null);
    const faviconInputRef = useRef<HTMLInputElement | null>(null);
    const [logoPreview, setLogoPreview] = useState<string | null>(
        branding?.logo_url ?? null,
    );
    const [faviconPreview, setFaviconPreview] = useState<string | null>(
        branding?.favicon_url ?? null,
    );

    const brandingForm = useForm<{
        logo: File | null;
        favicon: File | null;
        reset_logo: boolean;
        reset_favicon: boolean;
    }>({
        logo: null,
        favicon: null,
        reset_logo: false,
        reset_favicon: false,
    });

    const handleSaveBranding = (event: React.FormEvent) => {
        event.preventDefault();

        brandingForm.post(updateBranding.url(), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                brandingForm.setData({
                    logo: null,
                    favicon: null,
                    reset_logo: false,
                    reset_favicon: false,
                });
            },
        });
    };

    const webhookForm = useForm({
        discord_webhook_url: studioSettings.discord_webhook_url ?? '',
        whatsapp_webhook_url: studioSettings.whatsapp_webhook_url ?? '',
        reminders_enabled: studioSettings.reminders_enabled,
        reminder_lead_minutes: studioSettings.reminder_lead_minutes,
        carousel_maker_url: studioSettings.carousel_maker_url ?? '',
    });

    const handleSaveWebhooks = (event: React.FormEvent) => {
        event.preventDefault();

        webhookForm.transform((data) => ({
            discord_webhook_url: data.discord_webhook_url || null,
            whatsapp_webhook_url: data.whatsapp_webhook_url || null,
            reminders_enabled: data.reminders_enabled,
            reminder_lead_minutes: Number(data.reminder_lead_minutes),
            carousel_maker_url: data.carousel_maker_url || null,
        }));

        webhookForm.put(updateWebhooks.url(), {
            preserveScroll: true,
        });
    };

    const handleRotateToken = () => {
        setRotatingToken(true);
        router.post(
            rotateIntegrationToken.url(),
            {},
            {
                preserveScroll: true,
                onSuccess: () => setShowToken(true),
                onFinish: () => setRotatingToken(false),
            },
        );
    };

    const handleCopyText = async (text: string, label: string) => {
        const ok = await copy(text);
        if (ok) {
            toast.success(`${label} disalin ke clipboard.`);
        }
    };

    const handleTestWebhook = () => {
        setTestingWebhook(true);
        router.post(
            testWebhook.url(),
            {},
            {
                preserveScroll: true,
                onFinish: () => setTestingWebhook(false),
            },
        );
    };

    return (
        <>
            <Head title="Team & Settings" />

            <div className="flex flex-col gap-6">
                {/* Page Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground">
                            Team &amp; Studio Settings
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Kelola profil anggota tim internal RTRw Studio dan
                            webhook pengingat jadwal Instagram.
                        </p>
                    </div>

                    {canManageTeam && activeTab === 'directory' && (
                        <Button
                            type="button"
                            onClick={() => {
                                setEditingMember(null);
                                setDrawerOpen(true);
                            }}
                            className="h-9 rounded-lg bg-primary px-4 text-primary-foreground shadow-xs hover:bg-[#1D4ED8]"
                        >
                            <Plus className="size-4" strokeWidth={2} />
                            Add Member
                        </Button>
                    )}
                </div>

                {/* Segmented Tabs */}
                <div className="flex w-full items-center gap-1 overflow-x-auto rounded-lg border border-border bg-card p-1 shadow-xs sm:w-fit">
                    <button
                        type="button"
                        onClick={() => setActiveTab('directory')}
                        className={cn(
                            'inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors',
                            activeTab === 'directory'
                                ? 'bg-muted font-semibold text-foreground'
                                : 'text-muted-foreground hover:text-foreground',
                        )}
                    >
                        <Users className="size-3.5" />
                        Team Directory ({members.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('webhooks')}
                        className={cn(
                            'inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors',
                            activeTab === 'webhooks'
                                ? 'bg-muted font-semibold text-foreground'
                                : 'text-muted-foreground hover:text-foreground',
                        )}
                    >
                        <BellRing className="size-3.5" />
                        Webhooks &amp; Integrations
                    </button>
                    {canManageTeam && (
                        <button
                            type="button"
                            onClick={() => setActiveTab('branding')}
                            className={cn(
                                'inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors',
                                activeTab === 'branding'
                                    ? 'bg-muted font-semibold text-foreground'
                                    : 'text-muted-foreground hover:text-foreground',
                            )}
                        >
                            <ImageIcon className="size-3.5" />
                            Branding (Logo &amp; Favicon)
                        </button>
                    )}
                </div>

                {/* TEAM DIRECTORY TAB */}
                {activeTab === 'directory' && (
                    <section className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {members.map((member) => {
                                const canEdit =
                                    canManageTeam ||
                                    member.id === auth.user.id;

                                return (
                                    <div
                                        key={member.id}
                                        className="flex flex-col justify-between gap-4 px-5 py-4 transition-colors hover:bg-muted/35 sm:flex-row sm:items-center"
                                    >
                                        <div className="flex min-w-0 items-center gap-3.5">
                                            <Avatar className="size-11 border border-border">
                                                <AvatarImage
                                                    src={
                                                        member.avatar_path ??
                                                        undefined
                                                    }
                                                    alt={member.name}
                                                />
                                                <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                                                    {getInitials(member.name)}
                                                </AvatarFallback>
                                            </Avatar>

                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <p className="truncate text-sm font-semibold text-foreground">
                                                        {member.name}
                                                    </p>
                                                    {member.id ===
                                                        auth.user.id && (
                                                        <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                                                            You
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="truncate text-xs text-muted-foreground">
                                                    {member.email}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center justify-end gap-2.5">
                                            {member.division && (
                                                <span
                                                    className={cn(
                                                        'inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium',
                                                        DIVISION_BADGE_CLASSES[
                                                            member.division
                                                        ],
                                                    )}
                                                >
                                                    {
                                                        DIVISION_LABELS[
                                                            member.division
                                                        ]
                                                    }
                                                </span>
                                            )}

                                            <StatusBadge
                                                status={
                                                    member.role === 'admin'
                                                        ? 'scheduled'
                                                        : 'draft'
                                                }
                                                label={
                                                    member.role === 'admin'
                                                        ? 'Super Admin'
                                                        : 'Core Team'
                                                }
                                            />

                                            {canEdit && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-8 text-muted-foreground hover:text-foreground"
                                                    aria-label={`Edit ${member.name}`}
                                                    onClick={() => {
                                                        setEditingMember(
                                                            member,
                                                        );
                                                        setDrawerOpen(true);
                                                    }}
                                                >
                                                    <Pencil className="size-4" />
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                )}

                {/* WEBHOOK & REMINDERS TAB */}
                {activeTab === 'webhooks' && (
                    <div className="grid gap-6 lg:grid-cols-12">
                        <section className="rounded-xl border border-border bg-card p-6 shadow-xs lg:col-span-8">
                            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
                                <div>
                                    <h2 className="text-base font-semibold text-foreground">
                                        Webhook Notifikasi Jadwal IG
                                    </h2>
                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                        Kirim pengingat otomatis ke Discord atau
                                        WhatsApp sebelum jadwal posting IG
                                        tayang.
                                    </p>
                                </div>
                                {!canManageTeam && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                                        <ShieldCheck className="size-3.5" />
                                        Admin Only
                                    </span>
                                )}
                            </div>

                            <form
                                onSubmit={handleSaveWebhooks}
                                className="mt-5 space-y-5"
                            >
                                <div className="flex items-center space-x-3">
                                    <Checkbox
                                        id="reminders-enabled"
                                        checked={
                                            webhookForm.data.reminders_enabled
                                        }
                                        disabled={!canManageTeam}
                                        onCheckedChange={(checked) =>
                                            webhookForm.setData(
                                                'reminders_enabled',
                                                Boolean(checked),
                                            )
                                        }
                                    />
                                    <Label htmlFor="reminders-enabled">
                                        Aktifkan pengingat otomatis jadwal
                                        posting Instagram
                                    </Label>
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="discord-webhook">
                                        Discord Webhook URL
                                    </Label>
                                    <Input
                                        id="discord-webhook"
                                        type="url"
                                        disabled={!canManageTeam}
                                        value={
                                            webhookForm.data.discord_webhook_url
                                        }
                                        onChange={(e) =>
                                            webhookForm.setData(
                                                'discord_webhook_url',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="https://discord.com/api/webhooks/..."
                                    />
                                    <InputError
                                        message={
                                            webhookForm.errors
                                                .discord_webhook_url
                                        }
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="whatsapp-webhook">
                                        WhatsApp Webhook URL (Opsional ·
                                        n8n/Fonnte/Relay)
                                    </Label>
                                    <Input
                                        id="whatsapp-webhook"
                                        type="url"
                                        disabled={!canManageTeam}
                                        value={
                                            webhookForm.data
                                                .whatsapp_webhook_url
                                        }
                                        onChange={(e) =>
                                            webhookForm.setData(
                                                'whatsapp_webhook_url',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="https://hooks.example.com/whatsapp"
                                    />
                                    <InputError
                                        message={
                                            webhookForm.errors
                                                .whatsapp_webhook_url
                                        }
                                    />
                                </div>

                                <div className="grid max-w-xs gap-2">
                                    <Label htmlFor="lead-minutes">
                                        Waktu Pengingat Sebelum Tayang (menit)
                                    </Label>
                                    <Input
                                        id="lead-minutes"
                                        type="number"
                                        min={5}
                                        max={1440}
                                        disabled={!canManageTeam}
                                        value={
                                            webhookForm.data
                                                .reminder_lead_minutes
                                        }
                                        onChange={(e) =>
                                            webhookForm.setData(
                                                'reminder_lead_minutes',
                                                Number(e.target.value),
                                            )
                                        }
                                    />
                                    <p className="text-[11px] text-muted-foreground">
                                        Default: 60 menit (1 jam sebelum jadwal
                                        tayang WIB).
                                    </p>
                                    <InputError
                                        message={
                                            webhookForm.errors
                                                .reminder_lead_minutes
                                        }
                                    />
                                </div>

                                <div className="grid gap-2 border-t border-border pt-4">
                                    <Label htmlFor="carousel-maker-url">
                                        IG Carousel Maker URL (Deep Link)
                                    </Label>
                                    <Input
                                        id="carousel-maker-url"
                                        type="url"
                                        disabled={!canManageTeam}
                                        value={
                                            webhookForm.data.carousel_maker_url
                                        }
                                        onChange={(e) =>
                                            webhookForm.setData(
                                                'carousel_maker_url',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="https://carousel.rtrwstudio.com"
                                    />
                                    <p className="text-[11px] text-muted-foreground">
                                        Jika diisi, tombol &ldquo;Open in
                                        Carousel Maker&rdquo; akan muncul di
                                        drawer IG Scheduler.
                                    </p>
                                    <InputError
                                        message={
                                            webhookForm.errors
                                                .carousel_maker_url
                                        }
                                    />
                                </div>

                                {canManageTeam && (
                                    <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
                                        <Button
                                            type="submit"
                                            disabled={webhookForm.processing}
                                            className="rounded-lg bg-primary text-primary-foreground hover:bg-[#1D4ED8]"
                                        >
                                            {webhookForm.processing && (
                                                <Spinner />
                                            )}
                                            Simpan Pengaturan
                                        </Button>

                                        <Button
                                            type="button"
                                            variant="outline"
                                            disabled={testingWebhook}
                                            onClick={handleTestWebhook}
                                            className="rounded-lg"
                                        >
                                            {testingWebhook ? (
                                                <Spinner />
                                            ) : (
                                                <Send className="size-3.5" />
                                            )}
                                            Kirim Test Notifikasi
                                        </Button>
                                    </div>
                                )}
                            </form>
                        </section>

                        <aside className="flex flex-col gap-4 lg:col-span-4">
                            {/* Carousel Maker Push API Card */}
                            <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                                <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                                    <KeyRound className="size-4 text-primary" />
                                    IG Carousel Maker API
                                </div>
                                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                                    Gunakan endpoint dan token berikut di app IG
                                    Carousel Maker untuk push slide langsung ke
                                    Dashboard.
                                </p>

                                <div className="mt-4 space-y-3">
                                    <div className="space-y-1">
                                        <span className="text-[11px] font-medium text-muted-foreground">
                                            Base API Endpoint
                                        </span>
                                        <div className="flex items-center gap-1.5">
                                            <code className="flex-1 truncate rounded-md border border-border bg-muted/60 px-2.5 py-1.5 text-[11px] text-foreground">
                                                {integrationBaseUrl}
                                            </code>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="icon"
                                                className="size-7 shrink-0"
                                                aria-label="Salin Base URL"
                                                onClick={() =>
                                                    handleCopyText(
                                                        integrationBaseUrl,
                                                        'Base API URL',
                                                    )
                                                }
                                            >
                                                <Copy className="size-3.5" />
                                            </Button>
                                        </div>
                                    </div>

                                    {canManageTeam && (
                                        <div className="space-y-1.5">
                                            <span className="text-[11px] font-medium text-muted-foreground">
                                                API Token (Bearer /
                                                X-Studio-Token)
                                            </span>
                                            {studioSettings.integration_api_token ? (
                                                <div className="flex items-center gap-1.5">
                                                    <code className="flex-1 truncate rounded-md border border-border bg-muted/60 px-2.5 py-1.5 text-[11px] text-foreground">
                                                        {showToken
                                                            ? studioSettings.integration_api_token
                                                            : '••••••••••••••••••••••••••••'}
                                                    </code>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="icon"
                                                        className="size-7 shrink-0"
                                                        aria-label="Toggle token"
                                                        onClick={() =>
                                                            setShowToken(
                                                                (prev) => !prev,
                                                            )
                                                        }
                                                    >
                                                        {showToken ? (
                                                            <EyeOff className="size-3.5" />
                                                        ) : (
                                                            <Eye className="size-3.5" />
                                                        )}
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="icon"
                                                        className="size-7 shrink-0"
                                                        aria-label="Salin token"
                                                        onClick={() =>
                                                            handleCopyText(
                                                                studioSettings.integration_api_token ??
                                                                    '',
                                                                'API Token',
                                                            )
                                                        }
                                                    >
                                                        <Copy className="size-3.5" />
                                                    </Button>
                                                </div>
                                            ) : (
                                                <p className="text-[11px] text-muted-foreground">
                                                    Belum ada token. Klik
                                                    Generate Token di bawah.
                                                </p>
                                            )}

                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                disabled={rotatingToken}
                                                onClick={handleRotateToken}
                                                className="mt-1 h-8 w-full rounded-lg text-xs"
                                            >
                                                {rotatingToken ? (
                                                    <Spinner />
                                                ) : (
                                                    <RefreshCw className="size-3.5" />
                                                )}
                                                {studioSettings.integration_api_token
                                                    ? 'Rotate Token'
                                                    : 'Generate API Token'}
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Cron Snippet Card */}
                            <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                                <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                                    <Terminal className="size-4 text-primary" />
                                    Laravel Scheduler (Cron)
                                </div>
                                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                                    Command{' '}
                                    <code className="rounded bg-muted px-1 py-0.5 text-foreground">
                                        ig:send-reminders
                                    </code>{' '}
                                    sudah terdaftar otomatis setiap 5 menit di{' '}
                                    <code className="rounded bg-muted px-1 py-0.5 text-foreground">
                                        routes/console.php
                                    </code>
                                    .
                                </p>
                                <div className="mt-4 rounded-lg border border-border bg-muted/60 p-3 font-mono text-[11px] text-foreground">
                                    * * * * * php artisan schedule:run &gt;&gt;
                                    /dev/null 2&gt;&amp;1
                                </div>
                                <p className="mt-3 text-[11px] text-muted-foreground">
                                    Untuk uji manual di lokal, jalankan{' '}
                                    <code className="rounded bg-muted px-1 py-0.5 text-foreground">
                                        php artisan ig:send-reminders
                                    </code>
                                    .
                                </p>
                            </div>
                        </aside>
                    </div>
                )}

                {/* BRANDING TAB (SUPER ADMIN ONLY) */}
                {activeTab === 'branding' && canManageTeam && (
                    <section className="max-w-3xl rounded-xl border border-border bg-card p-6 shadow-xs">
                        <div className="border-b border-border pb-4">
                            <h2 className="text-base font-semibold text-foreground">
                                Studio Branding (Logo &amp; Favicon)
                            </h2>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                                Ubah logo aplikasi (sidebar, login, welcome) dan
                                favicon tab browser khusus oleh Super Admin.
                            </p>
                        </div>

                        <form
                            onSubmit={handleSaveBranding}
                            className="mt-6 space-y-6"
                        >
                            <div className="grid gap-6 sm:grid-cols-2">
                                {/* Logo Upload */}
                                <div className="flex flex-col justify-between rounded-xl border border-border bg-muted/30 p-5">
                                    <div>
                                        <Label className="text-sm font-semibold">
                                            Logo Aplikasi
                                        </Label>
                                        <p className="mt-0.5 text-xs text-muted-foreground">
                                            PNG, JPG, WebP, atau SVG (rasio 1:1,
                                            maks. 2MB)
                                        </p>

                                        <div className="mt-4 flex items-center gap-4">
                                            <div className="flex size-16 items-center justify-center overflow-hidden rounded-xl border border-border bg-card p-2">
                                                {logoPreview ? (
                                                    <img
                                                        src={logoPreview}
                                                        alt="Preview Logo"
                                                        className="size-full rounded-lg object-cover"
                                                    />
                                                ) : (
                                                    <AppLogoIcon className="size-10 text-primary" />
                                                )}
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <input
                                                    ref={logoInputRef}
                                                    type="file"
                                                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                                                    className="hidden"
                                                    onChange={(e) => {
                                                        const file =
                                                            e.target
                                                                .files?.[0] ??
                                                            null;
                                                        brandingForm.setData(
                                                            'logo',
                                                            file,
                                                        );
                                                        brandingForm.setData(
                                                            'reset_logo',
                                                            false,
                                                        );
                                                        if (file) {
                                                            setLogoPreview(
                                                                URL.createObjectURL(
                                                                    file,
                                                                ),
                                                            );
                                                        }
                                                    }}
                                                />
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-8 rounded-lg bg-card text-xs"
                                                    onClick={() =>
                                                        logoInputRef.current?.click()
                                                    }
                                                >
                                                    <Upload className="size-3.5" />
                                                    Pilih Logo
                                                </Button>
                                                {(logoPreview ||
                                                    branding?.logo_url) && (
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-7 justify-start px-2 text-xs text-muted-foreground"
                                                        onClick={() => {
                                                            brandingForm.setData(
                                                                'logo',
                                                                null,
                                                            );
                                                            brandingForm.setData(
                                                                'reset_logo',
                                                                true,
                                                            );
                                                            setLogoPreview(
                                                                null,
                                                            );
                                                        }}
                                                    >
                                                        <RotateCcw className="size-3" />
                                                        Reset Default
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                        <InputError
                                            message={brandingForm.errors.logo}
                                            className="mt-2"
                                        />
                                    </div>
                                </div>

                                {/* Favicon Upload */}
                                <div className="flex flex-col justify-between rounded-xl border border-border bg-muted/30 p-5">
                                    <div>
                                        <Label className="text-sm font-semibold">
                                            Favicon Browser
                                        </Label>
                                        <p className="mt-0.5 text-xs text-muted-foreground">
                                            PNG, SVG, ICO, atau WebP (32×32 /
                                            64×64, maks. 1MB)
                                        </p>

                                        <div className="mt-4 flex items-center gap-4">
                                            <div className="flex size-16 items-center justify-center overflow-hidden rounded-xl border border-border bg-card p-3">
                                                {faviconPreview ? (
                                                    <img
                                                        src={faviconPreview}
                                                        alt="Preview Favicon"
                                                        className="size-8 object-contain"
                                                    />
                                                ) : (
                                                    <AppLogoIcon className="size-8 text-primary" />
                                                )}
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <input
                                                    ref={faviconInputRef}
                                                    type="file"
                                                    accept="image/png,image/svg+xml,image/x-icon,image/webp,.ico"
                                                    className="hidden"
                                                    onChange={(e) => {
                                                        const file =
                                                            e.target
                                                                .files?.[0] ??
                                                            null;
                                                        brandingForm.setData(
                                                            'favicon',
                                                            file,
                                                        );
                                                        brandingForm.setData(
                                                            'reset_favicon',
                                                            false,
                                                        );
                                                        if (file) {
                                                            setFaviconPreview(
                                                                URL.createObjectURL(
                                                                    file,
                                                                ),
                                                            );
                                                        }
                                                    }}
                                                />
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-8 rounded-lg bg-card text-xs"
                                                    onClick={() =>
                                                        faviconInputRef.current?.click()
                                                    }
                                                >
                                                    <Upload className="size-3.5" />
                                                    Pilih Favicon
                                                </Button>
                                                {(faviconPreview ||
                                                    branding?.favicon_url) && (
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-7 justify-start px-2 text-xs text-muted-foreground"
                                                        onClick={() => {
                                                            brandingForm.setData(
                                                                'favicon',
                                                                null,
                                                            );
                                                            brandingForm.setData(
                                                                'reset_favicon',
                                                                true,
                                                            );
                                                            setFaviconPreview(
                                                                null,
                                                            );
                                                        }}
                                                    >
                                                        <RotateCcw className="size-3" />
                                                        Reset Default
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                        <InputError
                                            message={
                                                brandingForm.errors.favicon
                                            }
                                            className="mt-2"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-end border-t border-border pt-4">
                                <Button
                                    type="submit"
                                    disabled={brandingForm.processing}
                                    className="rounded-lg bg-primary text-primary-foreground hover:bg-[#1D4ED8]"
                                >
                                    {brandingForm.processing && <Spinner />}
                                    Simpan Logo &amp; Favicon
                                </Button>
                            </div>
                        </form>
                    </section>
                )}
            </div>

            <TeamMemberDrawer
                open={drawerOpen}
                onOpenChange={setDrawerOpen}
                member={editingMember}
                canManageTeam={canManageTeam}
                currentUserId={auth.user.id}
            />
        </>
    );
}

TeamIndex.layout = {
    breadcrumbs: [
        {
            title: 'Team & Settings',
            href: teamIndex(),
        },
    ],
};
