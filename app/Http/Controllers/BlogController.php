<?php

namespace App\Http\Controllers;

use App\Enums\PostStatus;
use App\Models\Category;
use App\Models\Post;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BlogController extends Controller
{
    public function index(Request $request): Response
    {
        $categorySlug = $request->string('category')->trim()->toString();
        $search = $request->string('search')->trim()->toString();
        $tag = $request->string('tag')->trim()->toString();

        $posts = Post::query()
            ->published()
            ->with([
                'category:id,name,slug',
                'author:id,name,avatar_path,division',
            ])
            ->when($categorySlug !== '' && $categorySlug !== 'all', function ($query) use ($categorySlug): void {
                $query->whereHas('category', fn ($categoryQuery) => $categoryQuery->where('slug', $categorySlug));
            })
            ->when($tag !== '', function ($query) use ($tag): void {
                $query->whereJsonContains('tags', $tag);
            })
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($subQuery) use ($search): void {
                    $subQuery->where('title', 'like', "%{$search}%")
                        ->orWhere('excerpt', 'like', "%{$search}%");
                });
            })
            ->orderByDesc('published_at')
            ->latest('id')
            ->paginate(9)
            ->withQueryString();

        $categories = Category::query()
            ->withCount(['posts' => fn ($query) => $query->published()])
            ->orderBy('name')
            ->get(['id', 'name', 'slug']);

        return Inertia::render('blog/index', [
            'posts' => $posts,
            'categories' => $categories,
            'filters' => [
                'category' => $categorySlug !== '' ? $categorySlug : 'all',
                'search' => $search,
                'tag' => $tag,
            ],
        ]);
    }

    public function show(Request $request, string $slug): Response
    {
        $post = Post::query()
            ->with([
                'category:id,name,slug',
                'author:id,name,avatar_path,division',
            ])
            ->where('slug', $slug)
            ->firstOrFail();

        $isPublished = $post->status === PostStatus::Published
            && ($post->published_at === null || $post->published_at->lessThanOrEqualTo(now()));

        if (! $isPublished && $request->user() === null) {
            abort(404);
        }

        $relatedPosts = Post::query()
            ->published()
            ->with([
                'category:id,name,slug',
                'author:id,name,avatar_path',
            ])
            ->whereKeyNot($post->id)
            ->when($post->category_id !== null, fn ($query) => $query->where('category_id', $post->category_id))
            ->orderByDesc('published_at')
            ->limit(3)
            ->get(['id', 'title', 'slug', 'excerpt', 'thumbnail_url', 'category_id', 'author_id', 'published_at']);

        return Inertia::render('blog/show', [
            'post' => $post,
            'relatedPosts' => $relatedPosts,
            'isPreview' => ! $isPublished,
        ]);
    }
}
