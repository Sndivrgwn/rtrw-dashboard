import { router, useForm } from '@inertiajs/react';
import { Camera, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
    destroy as destroyMember,
    store as storeMember,
    update as updateMember,
} from '@/actions/App/Http/Controllers/TeamController';
import InputError from '@/components/input-error';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { Spinner } from '@/components/ui/spinner';
import { useInitials } from '@/hooks/use-initials';
import type { UserDivision, UserRole } from '@/types/auth';
import type { IgTeamMember } from '@/types/ig-post';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    member: IgTeamMember | null;
    canManageTeam: boolean;
    currentUserId: number;
};

type MemberFormData = {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    division: string;
    avatar: File | null;
};

const DIVISION_LABELS: Record<UserDivision, string> = {
    game_dev: 'Game Dev',
    web_dev: 'Web Dev',
    '2d_art': '2D Art',
    marketing: 'Marketing',
};

export function TeamMemberDrawer({
    open,
    onOpenChange,
    member,
    canManageTeam,
    currentUserId,
}: Props) {
    const getInitials = useInitials();
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const [confirmingDelete, setConfirmingDelete] = useState(false);

    const form = useForm<MemberFormData>({
        name: '',
        email: '',
        password: '',
        role: 'member',
        division: 'game_dev',
        avatar: null,
    });

    useEffect(() => {
        if (!open) {
            setConfirmingDelete(false);
            return;
        }

        if (member) {
            form.setData({
                name: member.name,
                email: member.email,
                password: '',
                role: member.role,
                division: member.division ?? 'none',
                avatar: null,
            });
            setAvatarPreview(member.avatar_path ?? null);
        } else {
            form.setData({
                name: '',
                email: '',
                password: '',
                role: 'member',
                division: 'game_dev',
                avatar: null,
            });
            setAvatarPreview(null);
        }

        form.clearErrors();
        setConfirmingDelete(false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, member?.id]);

    const handleAvatarChange = (file: File | null) => {
        form.setData('avatar', file);
        if (file) {
            setAvatarPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();

        const payload: Record<string, unknown> = {
            name: form.data.name,
            email: form.data.email,
            division:
                form.data.division !== 'none' ? form.data.division : null,
        };

        if (canManageTeam) {
            payload.role = form.data.role;
        }

        if (form.data.password.trim() !== '') {
            payload.password = form.data.password;
        }

        if (form.data.avatar) {
            payload.avatar = form.data.avatar;
        }

        form.transform(() => payload);

        if (member) {
            form.post(updateMember.url(member.id), {
                forceFormData: form.data.avatar !== null,
                preserveScroll: true,
                onSuccess: () => onOpenChange(false),
            });
        } else {
            form.post(storeMember.url(), {
                forceFormData: form.data.avatar !== null,
                preserveScroll: true,
                onSuccess: () => onOpenChange(false),
            });
        }
    };

    const handleDelete = () => {
        if (!member) {
            return;
        }

        router.delete(destroyMember.url(member.id), {
            preserveScroll: true,
            onSuccess: () => onOpenChange(false),
        });
    };

    const canDelete =
        canManageTeam && member !== null && member.id !== currentUserId;

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className="flex w-full flex-col gap-0 p-0 sm:max-w-lg"
            >
                <SheetHeader className="border-b border-border bg-card px-6 py-5 text-left">
                    <SheetTitle className="text-lg font-semibold tracking-tight text-foreground">
                        {member ? 'Edit Anggota Tim' : 'Tambah Anggota Tim'}
                    </SheetTitle>
                    <SheetDescription className="text-xs text-muted-foreground">
                        {member
                            ? 'Perbarui profil, divisi, avatar, atau hak akses anggota tim.'
                            : 'Tambahkan akun internal baru untuk anggota tim RTRw Studio.'}
                    </SheetDescription>
                </SheetHeader>

                <form
                    onSubmit={handleSubmit}
                    className="flex flex-1 flex-col overflow-hidden"
                >
                    <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
                        {/* Avatar Picker */}
                        <div className="flex items-center gap-4">
                            <Avatar className="size-16 border border-border">
                                <AvatarImage
                                    src={avatarPreview ?? undefined}
                                    alt={form.data.name || 'Avatar'}
                                />
                                <AvatarFallback className="bg-primary/10 text-base font-semibold text-primary">
                                    {getInitials(form.data.name || 'RT')}
                                </AvatarFallback>
                            </Avatar>
                            <div className="space-y-1.5">
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    className="hidden"
                                    onChange={(e) =>
                                        handleAvatarChange(
                                            e.target.files?.[0] ?? null,
                                        )
                                    }
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="h-8 rounded-lg text-xs"
                                    onClick={() =>
                                        fileInputRef.current?.click()
                                    }
                                >
                                    <Camera className="size-3.5" />
                                    Ubah Avatar
                                </Button>
                                <p className="text-[11px] text-muted-foreground">
                                    JPG, PNG, WebP · Maks. 4MB
                                </p>
                                <InputError message={form.errors.avatar} />
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="member-name">Nama Lengkap</Label>
                            <Input
                                id="member-name"
                                value={form.data.name}
                                onChange={(e) =>
                                    form.setData('name', e.target.value)
                                }
                                placeholder="Nama anggota tim"
                                required
                            />
                            <InputError message={form.errors.name} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="member-email">Email Kerja</Label>
                            <Input
                                id="member-email"
                                type="email"
                                value={form.data.email}
                                onChange={(e) =>
                                    form.setData('email', e.target.value)
                                }
                                placeholder="nama@rtrwstudio.com"
                                required
                            />
                            <InputError message={form.errors.email} />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-2">
                                <Label>Divisi</Label>
                                <Select
                                    value={form.data.division}
                                    onValueChange={(value) =>
                                        form.setData('division', value)
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">
                                            Belum ditentukan
                                        </SelectItem>
                                        {(
                                            Object.keys(
                                                DIVISION_LABELS,
                                            ) as UserDivision[]
                                        ).map((key) => (
                                            <SelectItem key={key} value={key}>
                                                {DIVISION_LABELS[key]}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={form.errors.division} />
                            </div>

                            <div className="grid gap-2">
                                <Label>Role Akses</Label>
                                <Select
                                    value={form.data.role}
                                    disabled={!canManageTeam}
                                    onValueChange={(value) =>
                                        form.setData('role', value as UserRole)
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="admin">
                                            Super Admin
                                        </SelectItem>
                                        <SelectItem value="member">
                                            Core Team
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                <InputError message={form.errors.role} />
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="member-password">
                                {member
                                    ? 'Password Baru (Opsional)'
                                    : 'Password Awal'}
                            </Label>
                            <Input
                                id="member-password"
                                type="password"
                                value={form.data.password}
                                onChange={(e) =>
                                    form.setData('password', e.target.value)
                                }
                                placeholder={
                                    member
                                        ? 'Kosongkan jika tidak ingin mengubah'
                                        : 'Minimal 8 karakter'
                                }
                                required={!member}
                            />
                            <InputError message={form.errors.password} />
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-border bg-card px-6 py-4">
                        <div>
                            {canDelete &&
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
                                {member ? 'Simpan' : 'Tambah Anggota'}
                            </Button>
                        </div>
                    </div>
                </form>
            </SheetContent>
        </Sheet>
    );
}
