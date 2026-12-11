<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\CategoryResource;
use App\Http\Resources\PostResource;
use App\Models\Category;
use App\Models\Post;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class BlogApiController extends Controller
{
    /**
     * List published blog posts with pagination, category, tag, and search filters.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $categorySlug = $request->string('category')->trim()->toString();
        $tag = $request->string('tag')->trim()->toString();
        $search = $request->string('search')->trim()->toString();
        $perPage = min(50, max(1, $request->integer('per_page', 10)));

        $posts = Post::query()
            ->published()
            ->with([
                'category:id,name,slug',
                'author:id,name,avatar_path',
            ])
            ->when($categorySlug !== '', function ($query) use ($categorySlug): void {
                $query->whereHas('category', fn ($catQuery) => $catQuery->where('slug', $categorySlug));
            })
            ->when($tag !== '', fn ($query) => $query->whereJsonContains('tags', $tag))
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($subQuery) use ($search): void {
                    $subQuery->where('title', 'like', "%{$search}%")
                        ->orWhere('excerpt', 'like', "%{$search}%");
                });
            })
            ->orderByDesc('published_at')
            ->latest('id')
            ->paginate($perPage)
            ->withQueryString();

        return PostResource::collection($posts);
    }

    /**
     * Fetch a single published blog post by slug.
     */
    public function show(string $slug): PostResource
    {
        $post = Post::query()
            ->published()
            ->with([
                'category:id,name,slug',
                'author:id,name,avatar_path',
            ])
            ->where('slug', $slug)
            ->firstOrFail();

        return new PostResource($post);
    }

    /**
     * List blog categories with published post counts.
     */
    public function categories(): AnonymousResourceCollection
    {
        $categories = Category::query()
            ->withCount(['posts' => fn ($query) => $query->published()])
            ->orderBy('name')
            ->get();

        return CategoryResource::collection($categories);
    }
}
