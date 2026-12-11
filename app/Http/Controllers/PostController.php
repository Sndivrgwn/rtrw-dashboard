<?php

namespace App\Http\Controllers;

use App\Enums\PostStatus;
use App\Http\Requests\Post\StorePostRequest;
use App\Http\Requests\Post\UpdatePostRequest;
use App\Http\Requests\Post\UploadPostImageRequest;
use App\Models\Category;
use App\Models\Post;
use App\Services\HtmlSanitizer;
use App\Services\PostMediaStorage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class PostController extends Controller
{
    public function __construct(
        private PostMediaStorage $mediaStorage,
        private HtmlSanitizer $htmlSanitizer,
    ) {}

    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->toString();
        $status = $request->string('status')->toString();
        $category = $request->string('category')->toString();

        $posts = Post::query()
            ->with([
                'category:id,name,slug',
                'author:id,name,email,avatar_path',
            ])
            ->when($status !== '' && $status !== 'all', fn ($query) => $query->where('status', $status))
            ->when($category !== '' && $category !== 'all', function ($query) use ($category): void {
                if (ctype_digit($category)) {
                    $query->where('category_id', (int) $category);
                }
            })
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($subQuery) use ($search): void {
                    $subQuery->where('title', 'like', "%{$search}%")
                        ->orWhere('slug', 'like', "%{$search}%")
                        ->orWhere('excerpt', 'like', "%{$search}%");
                });
            })
            ->latest('updated_at')
            ->paginate(12)
            ->withQueryString();

        $statusCounts = Post::query()
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $publishedCount = (int) ($statusCounts[PostStatus::Published->value] ?? 0);
        $draftCount = (int) ($statusCounts[PostStatus::Draft->value] ?? 0);

        return Inertia::render('posts/index', [
            'posts' => $posts,
            'categories' => fn () => Category::query()
                ->withCount('posts')
                ->orderBy('name')
                ->get(['id', 'name', 'slug', 'description']),
            'stats' => [
                'total' => $publishedCount + $draftCount,
                'published' => $publishedCount,
                'draft' => $draftCount,
            ],
            'filters' => [
                'search' => $search,
                'status' => $status !== '' ? $status : 'all',
                'category' => $category !== '' ? $category : 'all',
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('posts/create', [
            'categories' => Category::query()
                ->orderBy('name')
                ->get(['id', 'name', 'slug']),
        ]);
    }

    public function store(StorePostRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $sanitizedContent = $this->htmlSanitizer->sanitize((string) $validated['content']);

        $thumbnailUrl = isset($validated['thumbnail_url']) && is_string($validated['thumbnail_url']) && trim($validated['thumbnail_url']) !== ''
            ? trim($validated['thumbnail_url'])
            : null;

        $thumbnailFile = $request->file('thumbnail');
        if ($thumbnailFile instanceof UploadedFile) {
            $thumbnailUrl = $this->mediaStorage->store($thumbnailFile, 'posts/thumbnails');
        }

        $status = (string) $validated['status'];
        $publishedAt = $validated['published_at'] ?? null;

        if ($status === PostStatus::Published->value && $publishedAt === null) {
            $publishedAt = now();
        }

        $excerpt = isset($validated['excerpt']) && is_string($validated['excerpt']) && trim($validated['excerpt']) !== ''
            ? trim($validated['excerpt'])
            : Str::limit(trim(strip_tags($sanitizedContent)), 180);

        $slug = isset($validated['slug']) && is_string($validated['slug']) && trim($validated['slug']) !== ''
            ? trim($validated['slug'])
            : Post::generateUniqueSlug((string) $validated['title']);

        $post = Post::query()->create([
            'title' => $validated['title'],
            'slug' => $slug,
            'content' => $sanitizedContent,
            'excerpt' => $excerpt,
            'thumbnail_url' => $thumbnailUrl,
            'status' => $status,
            'tags' => $validated['tags'] ?? [],
            'category_id' => $validated['category_id'] ?? null,
            'author_id' => $request->user()?->id,
            'meta_title' => $validated['meta_title'] ?? null,
            'meta_description' => $validated['meta_description'] ?? null,
            'published_at' => $publishedAt,
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $status === PostStatus::Published->value
                ? 'Artikel berhasil dipublikasikan.'
                : 'Artikel berhasil disimpan sebagai Draft.',
        ]);

        return to_route('dashboard.posts.edit', $post);
    }

    public function edit(Post $post): Response
    {
        $post->load([
            'category:id,name,slug',
            'author:id,name,email,avatar_path',
        ]);

        return Inertia::render('posts/edit', [
            'post' => $post,
            'categories' => Category::query()
                ->orderBy('name')
                ->get(['id', 'name', 'slug']),
        ]);
    }

    public function update(UpdatePostRequest $request, Post $post): RedirectResponse
    {
        $validated = $request->validated();
        $sanitizedContent = $this->htmlSanitizer->sanitize((string) $validated['content']);

        $thumbnailUrl = $post->thumbnail_url;

        if ($request->boolean('remove_thumbnail')) {
            $this->mediaStorage->delete($post->thumbnail_url);
            $thumbnailUrl = null;
        } elseif (array_key_exists('thumbnail_url', $validated) && is_string($validated['thumbnail_url']) && trim($validated['thumbnail_url']) !== '') {
            $thumbnailUrl = trim($validated['thumbnail_url']);
        }

        $thumbnailFile = $request->file('thumbnail');
        if ($thumbnailFile instanceof UploadedFile) {
            $this->mediaStorage->delete($post->thumbnail_url);
            $thumbnailUrl = $this->mediaStorage->store($thumbnailFile, 'posts/thumbnails');
        }

        $status = (string) $validated['status'];
        $publishedAt = $validated['published_at'] ?? $post->published_at;

        if ($status === PostStatus::Published->value && $publishedAt === null) {
            $publishedAt = now();
        }

        $excerpt = isset($validated['excerpt']) && is_string($validated['excerpt']) && trim($validated['excerpt']) !== ''
            ? trim($validated['excerpt'])
            : Str::limit(trim(strip_tags($sanitizedContent)), 180);

        $slug = isset($validated['slug']) && is_string($validated['slug']) && trim($validated['slug']) !== ''
            ? trim($validated['slug'])
            : Post::generateUniqueSlug((string) $validated['title'], $post->id);

        $post->update([
            'title' => $validated['title'],
            'slug' => $slug,
            'content' => $sanitizedContent,
            'excerpt' => $excerpt,
            'thumbnail_url' => $thumbnailUrl,
            'status' => $status,
            'tags' => $validated['tags'] ?? [],
            'category_id' => $validated['category_id'] ?? null,
            'meta_title' => $validated['meta_title'] ?? null,
            'meta_description' => $validated['meta_description'] ?? null,
            'published_at' => $publishedAt,
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $status === PostStatus::Published->value
                ? 'Artikel diperbarui dan dipublikasikan.'
                : 'Perubahan artikel disimpan sebagai Draft.',
        ]);

        return back();
    }

    public function destroy(Post $post): RedirectResponse
    {
        $this->mediaStorage->delete($post->thumbnail_url);
        $post->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Artikel berhasil dihapus.',
        ]);

        return to_route('dashboard.posts.index');
    }

    public function uploadImage(UploadPostImageRequest $request): JsonResponse
    {
        /** @var UploadedFile $image */
        $image = $request->file('image');
        $url = $this->mediaStorage->store($image, 'posts/content');

        return response()->json([
            'url' => $url,
        ]);
    }
}
