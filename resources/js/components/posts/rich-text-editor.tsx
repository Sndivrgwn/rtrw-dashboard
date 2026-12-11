import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
    Bold,
    Code,
    Heading1,
    Heading2,
    Heading3,
    ImagePlus,
    Italic,
    Link2,
    List,
    ListOrdered,
    Loader2,
    Minus,
    Quote,
    Redo2,
    Strikethrough,
    Undo2,
    Unlink,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

type RichTextEditorProps = {
    value: string;
    onChange: (html: string) => void;
    uploadUrl: string;
    placeholder?: string;
    error?: string;
};

function getXsrfToken(): string {
    if (typeof document === 'undefined') {
        return '';
    }

    const match = document.cookie
        .split('; ')
        .find((row) => row.startsWith('XSRF-TOKEN='));

    return match ? decodeURIComponent(match.split('=')[1] ?? '') : '';
}

export function RichTextEditor({
    value,
    onChange,
    uploadUrl,
    placeholder = 'Tulis isi artikel di sini...',
    error,
}: RichTextEditorProps) {
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [showLinkInput, setShowLinkInput] = useState(false);
    const [linkUrl, setLinkUrl] = useState('');
    const [showImageUrlInput, setShowImageUrlInput] = useState(false);
    const [imageUrl, setImageUrl] = useState('');

    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                heading: {
                    levels: [1, 2, 3],
                },
            }),
            Link.configure({
                openOnClick: false,
                autolink: true,
                HTMLAttributes: {
                    class: 'text-primary underline underline-offset-4',
                    rel: 'noopener noreferrer',
                },
            }),
            Image.configure({
                HTMLAttributes: {
                    class: 'rounded-xl border border-border my-4 max-w-full h-auto',
                },
            }),
            Placeholder.configure({
                placeholder,
            }),
        ],
        content: value,
        editorProps: {
            attributes: {
                class: 'prose prose-slate dark:prose-invert max-w-none min-h-[240px] sm:min-h-[360px] px-3.5 py-3 sm:px-4 sm:py-3.5 text-sm leading-relaxed break-words focus:outline-none [&_pre]:max-w-full [&_pre]:overflow-x-auto [&_code]:break-words [&_table]:block [&_table]:overflow-x-auto',
            },
        },
        onUpdate({ editor: currentEditor }) {
            onChange(currentEditor.getHTML());
        },
    });

    if (!editor) {
        return (
            <div className="min-h-[400px] animate-pulse rounded-xl border border-border bg-muted/30" />
        );
    }

    const handleOpenLinkInput = () => {
        const currentHref = editor.getAttributes('link').href as
            | string
            | undefined;
        setLinkUrl(currentHref ?? '');
        setShowImageUrlInput(false);
        setShowLinkInput((prev) => !prev);
    };

    const handleApplyLink = () => {
        const trimmed = linkUrl.trim();
        if (!trimmed) {
            editor.chain().focus().extendMarkRange('link').unsetLink().run();
        } else {
            const safeUrl = /^https?:\/\/|^mailto:|^\//i.test(trimmed)
                ? trimmed
                : `https://${trimmed}`;
            editor
                .chain()
                .focus()
                .extendMarkRange('link')
                .setLink({ href: safeUrl, target: '_blank' })
                .run();
        }
        setShowLinkInput(false);
        setLinkUrl('');
    };

    const handleInsertImageUrl = () => {
        const trimmed = imageUrl.trim();
        if (trimmed) {
            editor.chain().focus().setImage({ src: trimmed }).run();
        }
        setShowImageUrlInput(false);
        setImageUrl('');
    };

    const handleFileUpload = async (file: File) => {
        setUploadingImage(true);
        try {
            const formData = new FormData();
            formData.append('image', file);

            const response = await fetch(uploadUrl, {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'X-XSRF-TOKEN': getXsrfToken(),
                    'X-Requested-With': 'XMLHttpRequest',
                },
                body: formData,
            });

            if (!response.ok) {
                const payload = (await response.json().catch(() => null)) as {
                    message?: string;
                } | null;
                throw new Error(
                    payload?.message ?? 'Gagal mengunggah gambar ke server.',
                );
            }

            const data = (await response.json()) as { url?: string };
            if (data.url) {
                editor
                    .chain()
                    .focus()
                    .setImage({ src: data.url, alt: file.name })
                    .run();
                toast.success('Gambar berhasil disisipkan.');
            }
        } catch (err) {
            toast.error(
                err instanceof Error
                    ? err.message
                    : 'Gagal mengunggah gambar.',
            );
        } finally {
            setUploadingImage(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const toolbarBtnClass = (active: boolean) =>
        cn(
            'inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
            active && 'bg-primary/10 text-primary',
        );

    return (
        <div
            className={cn(
                'min-w-0 overflow-hidden rounded-xl border bg-card transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15',
                error ? 'border-destructive' : 'border-border',
            )}
        >
            {/* Toolbar */}
            <div className="flex flex-nowrap items-center gap-1 overflow-x-auto border-b border-border bg-muted/40 px-2 py-2 sm:flex-wrap sm:overflow-visible sm:px-2.5">
                <button
                    type="button"
                    onClick={() =>
                        editor.chain().focus().toggleHeading({ level: 1 }).run()
                    }
                    className={toolbarBtnClass(
                        editor.isActive('heading', { level: 1 }),
                    )}
                    title="Heading 1"
                    aria-label="Heading 1"
                >
                    <Heading1 className="size-4" />
                </button>
                <button
                    type="button"
                    onClick={() =>
                        editor.chain().focus().toggleHeading({ level: 2 }).run()
                    }
                    className={toolbarBtnClass(
                        editor.isActive('heading', { level: 2 }),
                    )}
                    title="Heading 2"
                    aria-label="Heading 2"
                >
                    <Heading2 className="size-4" />
                </button>
                <button
                    type="button"
                    onClick={() =>
                        editor.chain().focus().toggleHeading({ level: 3 }).run()
                    }
                    className={toolbarBtnClass(
                        editor.isActive('heading', { level: 3 }),
                    )}
                    title="Heading 3"
                    aria-label="Heading 3"
                >
                    <Heading3 className="size-4" />
                </button>

                <span className="mx-1 h-5 w-px shrink-0 bg-border" />

                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    className={toolbarBtnClass(editor.isActive('bold'))}
                    title="Bold"
                    aria-label="Bold"
                >
                    <Bold className="size-4" />
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    className={toolbarBtnClass(editor.isActive('italic'))}
                    title="Italic"
                    aria-label="Italic"
                >
                    <Italic className="size-4" />
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleStrike().run()}
                    className={toolbarBtnClass(editor.isActive('strike'))}
                    title="Strikethrough"
                    aria-label="Strikethrough"
                >
                    <Strikethrough className="size-4" />
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleCode().run()}
                    className={toolbarBtnClass(editor.isActive('code'))}
                    title="Inline Code"
                    aria-label="Inline Code"
                >
                    <Code className="size-4" />
                </button>

                <span className="mx-1 h-5 w-px shrink-0 bg-border" />

                <button
                    type="button"
                    onClick={() =>
                        editor.chain().focus().toggleBulletList().run()
                    }
                    className={toolbarBtnClass(editor.isActive('bulletList'))}
                    title="Bullet List"
                    aria-label="Bullet List"
                >
                    <List className="size-4" />
                </button>
                <button
                    type="button"
                    onClick={() =>
                        editor.chain().focus().toggleOrderedList().run()
                    }
                    className={toolbarBtnClass(editor.isActive('orderedList'))}
                    title="Numbered List"
                    aria-label="Numbered List"
                >
                    <ListOrdered className="size-4" />
                </button>
                <button
                    type="button"
                    onClick={() =>
                        editor.chain().focus().toggleBlockquote().run()
                    }
                    className={toolbarBtnClass(editor.isActive('blockquote'))}
                    title="Quote"
                    aria-label="Quote"
                >
                    <Quote className="size-4" />
                </button>
                <button
                    type="button"
                    onClick={() =>
                        editor.chain().focus().setHorizontalRule().run()
                    }
                    className={toolbarBtnClass(false)}
                    title="Garis Pemisah"
                    aria-label="Horizontal Rule"
                >
                    <Minus className="size-4" />
                </button>

                <span className="mx-1 h-5 w-px shrink-0 bg-border" />

                <button
                    type="button"
                    onClick={handleOpenLinkInput}
                    className={toolbarBtnClass(
                        editor.isActive('link') || showLinkInput,
                    )}
                    title="Sisipkan Link"
                    aria-label="Insert Link"
                >
                    <Link2 className="size-4" />
                </button>
                {editor.isActive('link') && (
                    <button
                        type="button"
                        onClick={() =>
                            editor.chain().focus().unsetLink().run()
                        }
                        className={toolbarBtnClass(false)}
                        title="Hapus Link"
                        aria-label="Remove Link"
                    >
                        <Unlink className="size-4" />
                    </button>
                )}

                <button
                    type="button"
                    disabled={uploadingImage}
                    onClick={() => fileInputRef.current?.click()}
                    className={toolbarBtnClass(uploadingImage)}
                    title="Upload & Sisipkan Gambar"
                    aria-label="Upload Image"
                >
                    {uploadingImage ? (
                        <Loader2 className="size-4 animate-spin" />
                    ) : (
                        <ImagePlus className="size-4" />
                    )}
                </button>
                <button
                    type="button"
                    onClick={() => {
                        setShowLinkInput(false);
                        setShowImageUrlInput((prev) => !prev);
                    }}
                    className={cn(
                        'shrink-0 rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
                        showImageUrlInput && 'bg-primary/10 text-primary',
                    )}
                    title="Sisipkan Gambar dari URL"
                >
                    URL Img
                </button>

                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) {
                            void handleFileUpload(file);
                        }
                    }}
                />

                <div className="ml-auto flex shrink-0 items-center gap-1">
                    <button
                        type="button"
                        onClick={() => editor.chain().focus().undo().run()}
                        disabled={!editor.can().undo()}
                        className={cn(
                            toolbarBtnClass(false),
                            'disabled:opacity-40',
                        )}
                        title="Undo"
                        aria-label="Undo"
                    >
                        <Undo2 className="size-4" />
                    </button>
                    <button
                        type="button"
                        onClick={() => editor.chain().focus().redo().run()}
                        disabled={!editor.can().redo()}
                        className={cn(
                            toolbarBtnClass(false),
                            'disabled:opacity-40',
                        )}
                        title="Redo"
                        aria-label="Redo"
                    >
                        <Redo2 className="size-4" />
                    </button>
                </div>
            </div>

            {/* Inline Link Input Bar */}
            {showLinkInput && (
                <div className="flex flex-col gap-2 border-b border-border bg-muted/20 px-3 py-2 sm:flex-row sm:items-center">
                    <Input
                        type="url"
                        value={linkUrl}
                        onChange={(e) => setLinkUrl(e.target.value)}
                        placeholder="https://contoh.com/referensi"
                        className="h-8 min-w-0 flex-1 text-xs"
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                handleApplyLink();
                            }
                        }}
                    />
                    <div className="flex items-center justify-end gap-2">
                        <Button
                            type="button"
                            size="sm"
                            className="h-8 text-xs"
                            onClick={handleApplyLink}
                        >
                            Terapkan
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="h-8 text-xs"
                            onClick={() => setShowLinkInput(false)}
                        >
                            Batal
                        </Button>
                    </div>
                </div>
            )}

            {/* Inline Image URL Input Bar */}
            {showImageUrlInput && (
                <div className="flex flex-col gap-2 border-b border-border bg-muted/20 px-3 py-2 sm:flex-row sm:items-center">
                    <Input
                        type="url"
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        placeholder="https://contoh.com/gambar.webp"
                        className="h-8 min-w-0 flex-1 text-xs"
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                handleInsertImageUrl();
                            }
                        }}
                    />
                    <div className="flex items-center justify-end gap-2">
                        <Button
                            type="button"
                            size="sm"
                            className="h-8 text-xs"
                            onClick={handleInsertImageUrl}
                        >
                            Sisipkan
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="h-8 text-xs"
                            onClick={() => setShowImageUrlInput(false)}
                        >
                            Batal
                        </Button>
                    </div>
                </div>
            )}

            {/* Editor Surface */}
            <EditorContent editor={editor} className="min-w-0 overflow-x-hidden" />
        </div>
    );
}
