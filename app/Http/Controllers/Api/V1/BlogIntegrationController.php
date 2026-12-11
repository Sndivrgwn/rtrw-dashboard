<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\PostStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\StoreApiPostRequest;
use App\Http\Requests\Api\UpdateApiPostRequest;
use App\Http\Resources\PostResource;
use App\Models\Post;
use App\Models\User;
use App\Services\HtmlSanitizer;
use App\Services\PostMediaStorage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;

class BlogIntegrationController extends Controller
{
    public function __construct(
        private PostMediaStorage $mediaStorage,
        private HtmlSanitizer $htmlSanitizer,
    ) {}

    /**
     * Create a new blog post via API token.
     */
    public function store(StoreApiPostRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $defaultAuthorId = User::query()
            ->where('role', UserRole::Admin)
            ->value('id') ?? User::query()->value('id');

        abort_if($defaultAuthorId === null, 422, 'No internal studio user exists to own the created post.');

        $sanitizedContent = $this->htmlSanitizer->sanitize((string) $validated['content']);
        $status = (string) ($validated['status'] ?? PostStatus::Draft->value);
        $publishedAt = $validated['published_at'] ?? null;

        if ($status === PostStatus::Published->value && $publishedAt === null) {
            $publishedAt = now();
        }

        $thumbnailUrl = isset($validated['thumbnail_url']) && is_string($validated['thumbnail_url']) && trim($validated['thumbnail_url']) !== ''
            ? trim($validated['thumbnail_url'])
            : null;

        $thumbnailFile = $request->file('thumbnail');
        if ($thumbnailFile instanceof UploadedFile) {
            $thumbnailUrl = $this->mediaStorage->store($thumbnailFile, 'posts/thumbnails');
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
            'author_id' => $defaultAuthorId,
            'meta_title' => $validated['meta_title'] ?? null,
            'meta_description' => $validated['meta_description'] ?? null,
            'published_at' => $publishedAt,
        ]);

        $post->load(['category:id,name,slug', 'author:id,name,avatar_path']);

        return (new PostResource($post))
            ->additional(['message' => 'Blog post created successfully.'])
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Update an existing blog post via API token.
     */
    public function update(UpdateApiPostRequest $request, Post $post): JsonResponse
    {
        $validated = $request->validated();
        $updates = [];

        if (array_key_exists('title', $validated)) {
            $updates['title'] = $validated['title'];
        }

        if (array_key_exists('slug', $validated)) {
            $updates['slug'] = is_string($validated['slug']) && trim($validated['slug']) !== ''
                ? trim($validated['slug'])
                : Post::generateUniqueSlug((string) ($updates['title'] ?? $post->title), $post->id);
        }

        if (array_key_exists('content', $validated)) {
            $updates['content'] = $this->htmlSanitizer->sanitize((string) $validated['content']);
        }

        if (array_key_exists('excerpt', $validated)) {
            $updates['excerpt'] = $validated['excerpt'];
        }

        if (array_key_exists('category_id', $validated)) {
            $updates['category_id'] = $validated['category_id'];
        }

        if (array_key_exists('tags', $validated)) {
            $updates['tags'] = $validated['tags'] ?? [];
        }

        if (array_key_exists('meta_title', $validated)) {
            $updates['meta_title'] = $validated['meta_title'];
        }

        if (array_key_exists('meta_description', $validated)) {
            $updates['meta_description'] = $validated['meta_description'];
        }

        if (array_key_exists('status', $validated)) {
            $updates['status'] = $validated['status'];
        }

        if (array_key_exists('published_at', $validated)) {
            $updates['published_at'] = $validated['published_at'];
        }

        $nextStatus = (string) ($updates['status'] ?? $post->status->value);
        if ($nextStatus === PostStatus::Published->value && ($updates['published_at'] ?? $post->published_at) === null) {
            $updates['published_at'] = now();
        }

        if ($request->boolean('remove_thumbnail')) {
            $this->mediaStorage->delete($post->thumbnail_url);
            $updates['thumbnail_url'] = null;
        } elseif (array_key_exists('thumbnail_url', $validated)) {
            $updates['thumbnail_url'] = is_string($validated['thumbnail_url']) && trim($validated['thumbnail_url']) !== ''
                ? trim($validated['thumbnail_url'])
                : null;
        }

        $thumbnailFile = $request->file('thumbnail');
        if ($thumbnailFile instanceof UploadedFile) {
            $this->mediaStorage->delete($post->thumbnail_url);
            $updates['thumbnail_url'] = $this->mediaStorage->store($thumbnailFile, 'posts/thumbnails');
        }

        if ($updates !== []) {
            $post->update($updates);
        }

        $post->load(['category:id,name,slug', 'author:id,name,avatar_path']);

        return (new PostResource($post))
            ->additional(['message' => 'Blog post updated successfully.'])
            ->response()
            ->setStatusCode(200);
    }

    /**
     * Delete a blog post via API token.
     */
    public function destroy(Post $post): JsonResponse
    {
        $this->mediaStorage->delete($post->thumbnail_url);
        $post->delete();

        return response()->json([
            'message' => 'Blog post deleted successfully.',
        ]);
    }
}
