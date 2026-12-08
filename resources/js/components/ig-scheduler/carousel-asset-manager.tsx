import { router } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    Download,
    GripVertical,
    ImagePlus,
    Trash2,
    UploadCloud,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
    destroy as destroyMedia,
    downloadZip,
    reorder as reorderMedia,
    store as storeMedia,
} from '@/actions/App/Http/Controllers/IgPostMediaController';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { IgPostMediaItem } from '@/types/ig-post';

type Props = {
    postId?: number;
    existingMedia: IgPostMediaItem[];
    pendingFiles: File[];
    onPendingFilesChange: (files: File[]) => void;
};

const MAX_SLIDES = 10;

export function CarouselAssetManager({
    postId,
    existingMedia,
    pendingFiles,
    onPendingFilesChange,
}: Props) {
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [isDraggingOver, setIsDraggingOver] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
    const [orderedMedia, setOrderedMedia] =
        useState<IgPostMediaItem[]>(existingMedia);
    const [pendingPreviews, setPendingPreviews] = useState<string[]>([]);

    useEffect(() => {
        setOrderedMedia(existingMedia);
    }, [existingMedia]);

    useEffect(() => {
        const urls = pendingFiles.map((file) => URL.createObjectURL(file));
        setPendingPreviews(urls);

        return () => {
            urls.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [pendingFiles]);

    const currentCount = postId ? orderedMedia.length : pendingFiles.length;
    const remainingSlots = Math.max(0, MAX_SLIDES - currentCount);

    const handleFilesSelected = (fileList: FileList | null) => {
        if (!fileList || fileList.length === 0) {
            return;
        }

        const files = Array.from(fileList).filter((file) =>
            file.type.startsWith('image/'),
        );

        if (files.length === 0) {
            toast.error('Hanya file gambar (JPG, PNG, WebP) yang didukung.');
            return;
        }

        if (files.length > remainingSlots) {
            toast.error(
                `Maksimal ${MAX_SLIDES} slide per konten (tersisa ${remainingSlots} slot).`,
            );
            return;
        }

        if (postId) {
            setIsUploading(true);
            router.post(
                storeMedia.url(postId),
                { slides: files },
                {
                    only: ['posts'],
                    forceFormData: true,
                    preserveScroll: true,
                    onFinish: () => setIsUploading(false),
                },
            );
        } else {
            onPendingFilesChange([...pendingFiles, ...files]);
        }

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const persistMediaOrder = (nextMedia: IgPostMediaItem[]) => {
        setOrderedMedia(nextMedia);

        if (!postId) {
            return;
        }

        router.patch(
            reorderMedia.url(postId),
            { media_ids: nextMedia.map((item) => item.id) },
            { only: ['posts'], preserveScroll: true },
        );
    };

    const moveExistingSlide = (fromIndex: number, toIndex: number) => {
        if (
            toIndex < 0 ||
            toIndex >= orderedMedia.length ||
            fromIndex === toIndex
        ) {
            return;
        }

        const updated = [...orderedMedia];
        const [moved] = updated.splice(fromIndex, 1);
        updated.splice(toIndex, 0, moved);
        persistMediaOrder(updated);
    };

    const movePendingSlide = (fromIndex: number, toIndex: number) => {
        if (
            toIndex < 0 ||
            toIndex >= pendingFiles.length ||
            fromIndex === toIndex
        ) {
            return;
        }

        const updated = [...pendingFiles];
        const [moved] = updated.splice(fromIndex, 1);
        updated.splice(toIndex, 0, moved);
        onPendingFilesChange(updated);
    };

    const handleDeleteExisting = (mediaId: number) => {
        if (!postId) {
            return;
        }

        router.delete(destroyMedia.url({ igPost: postId, media: mediaId }), {
            only: ['posts'],
            preserveScroll: true,
        });
    };

    const handleRemovePending = (index: number) => {
        onPendingFilesChange(pendingFiles.filter((_, idx) => idx !== index));
    };

    return (
        <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h3 className="text-sm font-semibold text-foreground">
                        Carousel Assets &amp; Live Preview
                    </h3>
                    <p className="text-xs text-muted-foreground">
                        {currentCount} / {MAX_SLIDES} slide · Drag untuk ubah
                        urutan slide
                    </p>
                </div>

                {postId && orderedMedia.length > 0 && (
                    <Button
                        asChild
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 rounded-lg border-border bg-card text-xs font-medium"
                    >
                        <a href={downloadZip.url(postId)}>
                            <Download className="size-3.5" strokeWidth={1.75} />
                            Download All (.ZIP)
                        </a>
                    </Button>
                )}
            </div>

            {/* Drag & Drop Upload Zone */}
            <div
                onDragOver={(event) => {
                    event.preventDefault();
                    setIsDraggingOver(true);
                }}
                onDragLeave={() => setIsDraggingOver(false)}
                onDrop={(event) => {
                    event.preventDefault();
                    setIsDraggingOver(false);
                    handleFilesSelected(event.dataTransfer.files);
                }}
                onClick={() =>
                    remainingSlots > 0 && fileInputRef.current?.click()
                }
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                    if (
                        (event.key === 'Enter' || event.key === ' ') &&
                        remainingSlots > 0
                    ) {
                        event.preventDefault();
                        fileInputRef.current?.click();
                    }
                }}
                className={cn(
                    'flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-6 text-center transition-colors',
                    isDraggingOver
                        ? 'border-primary bg-primary/5'
                        : 'border-border bg-muted/40 hover:border-slate-300 hover:bg-muted/70 dark:hover:border-slate-600',
                    remainingSlots === 0 && 'cursor-not-allowed opacity-60',
                )}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    className="hidden"
                    disabled={remainingSlots === 0 || isUploading}
                    onChange={(event) =>
                        handleFilesSelected(event.target.files)
                    }
                />
                <div className="flex size-9 items-center justify-center rounded-lg bg-card text-primary shadow-xs">
                    {isUploading ? (
                        <UploadCloud
                            className="size-4.5 animate-pulse"
                            strokeWidth={1.75}
                        />
                    ) : (
                        <ImagePlus className="size-4.5" strokeWidth={1.75} />
                    )}
                </div>
                <p className="mt-2 text-xs font-medium text-foreground">
                    {isUploading
                        ? 'Mengunggah slide...'
                        : remainingSlots > 0
                          ? 'Drag & drop gambar di sini atau klik untuk pilih file'
                          : 'Batas maksimal 10 slide tercapai'}
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                    JPG, PNG, WebP · Maks. 10MB per slide
                </p>
            </div>

            {/* Existing Persisted Slides Grid */}
            {postId && orderedMedia.length > 0 && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {orderedMedia.map((slide, index) => (
                        <div
                            key={slide.id}
                            draggable
                            onDragStart={() => setDraggedIndex(index)}
                            onDragOver={(event) => event.preventDefault()}
                            onDrop={() => {
                                if (draggedIndex !== null) {
                                    moveExistingSlide(draggedIndex, index);
                                    setDraggedIndex(null);
                                }
                            }}
                            onDragEnd={() => setDraggedIndex(null)}
                            className={cn(
                                'group relative overflow-hidden rounded-xl border border-border bg-card shadow-xs transition-all',
                                draggedIndex === index &&
                                    'ring-2 ring-primary opacity-70',
                            )}
                        >
                            <div className="relative aspect-square overflow-hidden bg-muted">
                                <img
                                    src={slide.url}
                                    alt={slide.file_name}
                                    loading="lazy"
                                    decoding="async"
                                    className="size-full object-cover"
                                />
                                <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-md bg-slate-900/75 px-1.5 py-0.5 text-[10px] font-semibold text-white tabular-nums backdrop-blur-xs">
                                    <GripVertical className="size-3" />
                                    {String(index + 1).padStart(2, '0')}
                                </span>
                                <button
                                    type="button"
                                    onClick={() =>
                                        handleDeleteExisting(slide.id)
                                    }
                                    aria-label={`Hapus slide ${index + 1}`}
                                    className="absolute top-2 right-2 flex size-6 items-center justify-center rounded-md bg-slate-900/75 text-white opacity-90 transition-opacity hover:bg-destructive"
                                >
                                    <Trash2 className="size-3.5" />
                                </button>
                            </div>
                            <div className="flex items-center justify-between gap-1 border-t border-border px-2 py-1.5">
                                <span
                                    className="truncate text-[11px] text-muted-foreground"
                                    title={slide.file_name}
                                >
                                    {slide.file_name}
                                </span>
                                <div className="flex shrink-0 items-center gap-0.5">
                                    <button
                                        type="button"
                                        disabled={index === 0}
                                        onClick={() =>
                                            moveExistingSlide(index, index - 1)
                                        }
                                        aria-label="Geser ke kiri"
                                        className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30"
                                    >
                                        <ArrowLeft className="size-3" />
                                    </button>
                                    <button
                                        type="button"
                                        disabled={
                                            index === orderedMedia.length - 1
                                        }
                                        onClick={() =>
                                            moveExistingSlide(index, index + 1)
                                        }
                                        aria-label="Geser ke kanan"
                                        className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30"
                                    >
                                        <ArrowRight className="size-3" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Pending Slides Preview (Create Mode) */}
            {!postId && pendingFiles.length > 0 && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {pendingFiles.map((file, index) => (
                        <div
                            key={`${file.name}-${index}`}
                            draggable
                            onDragStart={() => setDraggedIndex(index)}
                            onDragOver={(event) => event.preventDefault()}
                            onDrop={() => {
                                if (draggedIndex !== null) {
                                    movePendingSlide(draggedIndex, index);
                                    setDraggedIndex(null);
                                }
                            }}
                            onDragEnd={() => setDraggedIndex(null)}
                            className="overflow-hidden rounded-xl border border-border bg-card shadow-xs"
                        >
                            <div className="relative aspect-square overflow-hidden bg-muted">
                                {pendingPreviews[index] && (
                                    <img
                                        src={pendingPreviews[index]}
                                        alt={file.name}
                                        className="size-full object-cover"
                                    />
                                )}
                                <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-md bg-slate-900/75 px-1.5 py-0.5 text-[10px] font-semibold text-white tabular-nums">
                                    {String(index + 1).padStart(2, '0')}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => handleRemovePending(index)}
                                    aria-label={`Hapus file ${file.name}`}
                                    className="absolute top-2 right-2 flex size-6 items-center justify-center rounded-md bg-slate-900/75 text-white hover:bg-destructive"
                                >
                                    <Trash2 className="size-3.5" />
                                </button>
                            </div>
                            <div className="flex items-center justify-between gap-1 border-t border-border px-2 py-1.5">
                                <span className="truncate text-[11px] text-muted-foreground">
                                    {file.name}
                                </span>
                                <div className="flex shrink-0 items-center gap-0.5">
                                    <button
                                        type="button"
                                        disabled={index === 0}
                                        onClick={() =>
                                            movePendingSlide(index, index - 1)
                                        }
                                        className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30"
                                    >
                                        <ArrowLeft className="size-3" />
                                    </button>
                                    <button
                                        type="button"
                                        disabled={
                                            index === pendingFiles.length - 1
                                        }
                                        onClick={() =>
                                            movePendingSlide(index, index + 1)
                                        }
                                        className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30"
                                    >
                                        <ArrowRight className="size-3" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
