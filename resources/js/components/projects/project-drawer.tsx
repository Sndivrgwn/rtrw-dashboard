import { router, useForm } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
    destroy as destroyProject,
    store as storeProject,
    update as updateProject,
} from '@/actions/App/Http/Controllers/ProjectController';
import InputError from '@/components/input-error';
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
import {
    PROJECT_STATUS_LABELS,
    PROJECT_TYPE_LABELS,
    type ProjectItem,
    type ProjectStatus,
    type ProjectType,
} from '@/types/project';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    project: ProjectItem | null;
};

type ProjectFormData = {
    name: string;
    type: ProjectType;
    status: ProjectStatus;
    progress: number;
    external_link: string;
    deadline: string;
};

function formatDateInput(iso: string | null): string {
    if (!iso) {
        return '';
    }

    return iso.slice(0, 10);
}

export function ProjectDrawer({ open, onOpenChange, project }: Props) {
    const [confirmingDelete, setConfirmingDelete] = useState(false);

    const form = useForm<ProjectFormData>({
        name: '',
        type: 'game',
        status: 'in_progress',
        progress: 0,
        external_link: '',
        deadline: '',
    });

    useEffect(() => {
        if (!open) {
            setConfirmingDelete(false);
            return;
        }

        if (project) {
            form.setData({
                name: project.name,
                type: project.type,
                status: project.status,
                progress: project.progress,
                external_link: project.external_link ?? '',
                deadline: formatDateInput(project.deadline),
            });
        } else {
            form.setData({
                name: '',
                type: 'game',
                status: 'planning',
                progress: 0,
                external_link: '',
                deadline: '',
            });
        }

        form.clearErrors();
        setConfirmingDelete(false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, project?.id]);

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();

        const payload = {
            name: form.data.name,
            type: form.data.type,
            status: form.data.status,
            progress: Number(form.data.progress),
            external_link: form.data.external_link || null,
            deadline: form.data.deadline || null,
        };

        form.transform(() => payload);

        if (project) {
            form.put(updateProject.url(project.id), {
                preserveScroll: true,
                onSuccess: () => onOpenChange(false),
            });
        } else {
            form.post(storeProject.url(), {
                preserveScroll: true,
                onSuccess: () => onOpenChange(false),
            });
        }
    };

    const handleDelete = () => {
        if (!project) {
            return;
        }

        router.delete(destroyProject.url(project.id), {
            preserveScroll: true,
            onSuccess: () => onOpenChange(false),
        });
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className="flex w-full flex-col gap-0 p-0 sm:max-w-lg"
            >
                <SheetHeader className="border-b border-border bg-card px-6 py-5 text-left">
                    <SheetTitle className="text-lg font-semibold tracking-tight text-foreground">
                        {project ? 'Edit Proyek' : 'Tambah Proyek Baru'}
                    </SheetTitle>
                    <SheetDescription className="text-xs text-muted-foreground">
                        Kelola proyek Game Dev atau Website Klien RTRw Studio.
                    </SheetDescription>
                </SheetHeader>

                <form
                    onSubmit={handleSubmit}
                    className="flex flex-1 flex-col overflow-hidden"
                >
                    <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
                        <div className="grid gap-2">
                            <Label htmlFor="project-name">Nama Proyek</Label>
                            <Input
                                id="project-name"
                                value={form.data.name}
                                onChange={(e) =>
                                    form.setData('name', e.target.value)
                                }
                                placeholder="Contoh: The 7 — Godot 4"
                                required
                            />
                            <InputError message={form.errors.name} />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-2">
                                <Label>Kategori</Label>
                                <Select
                                    value={form.data.type}
                                    onValueChange={(value) =>
                                        form.setData(
                                            'type',
                                            value as ProjectType,
                                        )
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {(
                                            Object.keys(
                                                PROJECT_TYPE_LABELS,
                                            ) as ProjectType[]
                                        ).map((key) => (
                                            <SelectItem key={key} value={key}>
                                                {PROJECT_TYPE_LABELS[key]}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={form.errors.type} />
                            </div>

                            <div className="grid gap-2">
                                <Label>Status</Label>
                                <Select
                                    value={form.data.status}
                                    onValueChange={(value) =>
                                        form.setData(
                                            'status',
                                            value as ProjectStatus,
                                        )
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {(
                                            Object.keys(
                                                PROJECT_STATUS_LABELS,
                                            ) as ProjectStatus[]
                                        ).map((key) => (
                                            <SelectItem key={key} value={key}>
                                                {PROJECT_STATUS_LABELS[key]}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={form.errors.status} />
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="project-progress">
                                    Progres Penyelesaian
                                </Label>
                                <span className="text-sm font-semibold text-foreground tabular-nums">
                                    {form.data.progress}%
                                </span>
                            </div>
                            <input
                                id="project-progress"
                                type="range"
                                min={0}
                                max={100}
                                step={5}
                                value={form.data.progress}
                                onChange={(e) =>
                                    form.setData(
                                        'progress',
                                        Number(e.target.value),
                                    )
                                }
                                className="h-2 w-full cursor-pointer accent-primary"
                            />
                            <InputError message={form.errors.progress} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="project-deadline">
                                Target Deadline
                            </Label>
                            <Input
                                id="project-deadline"
                                type="date"
                                value={form.data.deadline}
                                onChange={(e) =>
                                    form.setData('deadline', e.target.value)
                                }
                            />
                            <InputError message={form.errors.deadline} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="project-link">
                                Link Repository / Staging (Opsional)
                            </Label>
                            <Input
                                id="project-link"
                                type="url"
                                value={form.data.external_link}
                                onChange={(e) =>
                                    form.setData(
                                        'external_link',
                                        e.target.value,
                                    )
                                }
                                placeholder="https://github.com/rtrw-studio/..."
                            />
                            <InputError message={form.errors.external_link} />
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-border bg-card px-6 py-4">
                        <div>
                            {project &&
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
                                {project ? 'Simpan' : 'Tambah Proyek'}
                            </Button>
                        </div>
                    </div>
                </form>
            </SheetContent>
        </Sheet>
    );
}
