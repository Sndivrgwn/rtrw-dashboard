<?php

use App\Enums\PostStatus;
use App\Models\Category;
use App\Models\Post;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

test('guests are redirected when accessing admin posts dashboard', function () {
    $this->get(route('dashboard.posts.index'))
        ->assertRedirect(route('login'));
});

test('authenticated users can list, search, and filter posts in admin dashboard', function () {
    $user = User::factory()->create();
    $devlog = Category::factory()->create(['name' => 'Devlog', 'slug' => 'devlog']);
    $news = Category::factory()->create(['name' => 'News', 'slug' => 'news']);

    Post::factory()->published()->create([
        'title' => 'Godot 4 Combat Breakdown',
        'category_id' => $devlog->id,
        'author_id' => $user->id,
    ]);

    Post::factory()->draft()->create([
        'title' => 'Studio Internal Announcement',
        'category_id' => $news->id,
        'author_id' => $user->id,
    ]);

    $this->actingAs($user)
        ->get(route('dashboard.posts.index', [
            'status' => PostStatus::Published->value,
            'category' => $devlog->id,
            'search' => 'Combat',
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('posts/index')
            ->has('posts.data', 1)
            ->where('posts.data.0.title', 'Godot 4 Combat Breakdown')
            ->where('stats.total', 2)
            ->where('stats.published', 1)
            ->where('stats.draft', 1),
        );
});

test('authenticated users can create a post with auto-generated slug, thumbnail, tags, and sanitized content', function () {
    Storage::fake('public');
    $user = User::factory()->create();
    $category = Category::factory()->create();

    $response = $this->actingAs($user)->post(route('dashboard.posts.store'), [
        'title' => 'Peluncuran Fitur Blog Baru!',
        'slug' => '',
        'content' => '<h2>Halo Dunia</h2><p>Artikel <strong>penting</strong></p><script>alert("xss")</script>',
        'excerpt' => 'Ringkasan artikel peluncuran blog.',
        'status' => PostStatus::Published->value,
        'category_id' => $category->id,
        'tags' => ['laravel', 'inertia'],
        'thumbnail' => UploadedFile::fake()->image('cover.png', 1200, 630),
        'meta_title' => 'Peluncuran Fitur Blog | RTRw Studio',
        'meta_description' => 'Baca detail peluncuran fitur blog terbaru.',
    ]);

    $post = Post::query()->where('title', 'Peluncuran Fitur Blog Baru!')->first();

    expect($post)->not->toBeNull()
        ->and($post->slug)->toBe('peluncuran-fitur-blog-baru')
        ->and($post->status)->toBe(PostStatus::Published)
        ->and($post->published_at)->not->toBeNull()
        ->and($post->author_id)->toBe($user->id)
        ->and($post->tags)->toBe(['laravel', 'inertia'])
        ->and($post->thumbnail_url)->not->toBeNull()
        ->and($post->content)->toContain('<h2>Halo Dunia</h2>')
        ->and($post->content)->not->toContain('<script>');

    $response->assertRedirect(route('dashboard.posts.edit', $post));
});

test('creating a post rejects duplicate custom slugs and missing required fields', function () {
    $user = User::factory()->create();
    Post::factory()->create(['slug' => 'artikel-unik', 'author_id' => $user->id]);

    $this->actingAs($user)
        ->post(route('dashboard.posts.store'), [
            'title' => '',
            'slug' => 'artikel-unik',
            'content' => '',
            'status' => PostStatus::Draft->value,
        ])
        ->assertSessionHasErrors(['title', 'slug', 'content']);
});

test('authenticated users can update and delete a post', function () {
    $user = User::factory()->create();
    $post = Post::factory()->draft()->create([
        'title' => 'Draf Awal',
        'slug' => 'draf-awal',
        'author_id' => $user->id,
    ]);

    $this->actingAs($user)
        ->put(route('dashboard.posts.update', $post), [
            'title' => 'Artikel Final',
            'slug' => 'artikel-final',
            'content' => '<p>Konten sudah final.</p>',
            'status' => PostStatus::Published->value,
            'tags' => ['release'],
        ])
        ->assertRedirect();

    $post->refresh();
    expect($post->title)->toBe('Artikel Final')
        ->and($post->slug)->toBe('artikel-final')
        ->and($post->status)->toBe(PostStatus::Published)
        ->and($post->published_at)->not->toBeNull();

    $this->actingAs($user)
        ->delete(route('dashboard.posts.destroy', $post))
        ->assertRedirect(route('dashboard.posts.index'));

    expect(Post::query()->find($post->id))->toBeNull();
});

test('authenticated users can upload inline editor images and manage categories', function () {
    Storage::fake('public');
    $user = User::factory()->create();

    $uploadResponse = $this->actingAs($user)->postJson(route('dashboard.posts.upload-image'), [
        'image' => UploadedFile::fake()->image('inline.jpg', 800, 600),
    ]);

    $uploadResponse->assertOk()
        ->assertJsonStructure(['url']);

    $this->actingAs($user)
        ->post(route('dashboard.categories.store'), [
            'name' => 'Tutorial Laravel',
            'description' => 'Panduan teknis Laravel.',
        ])
        ->assertRedirect();

    $category = Category::query()->where('slug', 'tutorial-laravel')->first();
    expect($category)->not->toBeNull();

    $this->actingAs($user)
        ->delete(route('dashboard.categories.destroy', $category))
        ->assertRedirect();

    expect(Category::query()->find($category->id))->toBeNull();
});

test('public visitors only see published posts on blog index and can filter by category', function () {
    $user = User::factory()->create();
    $devlog = Category::factory()->create(['name' => 'Devlog', 'slug' => 'devlog']);
    $engineering = Category::factory()->create(['name' => 'Engineering', 'slug' => 'engineering']);

    Post::factory()->published()->create([
        'title' => 'Published Devlog',
        'category_id' => $devlog->id,
        'author_id' => $user->id,
    ]);

    Post::factory()->published()->create([
        'title' => 'Published Engineering',
        'category_id' => $engineering->id,
        'author_id' => $user->id,
    ]);

    Post::factory()->draft()->create([
        'title' => 'Secret Draft',
        'category_id' => $devlog->id,
        'author_id' => $user->id,
    ]);

    $this->get(route('blog.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('blog/index')
            ->has('posts.data', 2),
        );

    $this->get(route('blog.index', ['category' => 'devlog']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('blog/index')
            ->has('posts.data', 1)
            ->where('posts.data.0.title', 'Published Devlog'),
        );
});

test('public visitors can read published posts, get 404 for drafts, and admins can preview drafts', function () {
    $user = User::factory()->create();

    $published = Post::factory()->published()->create([
        'title' => 'Artikel Publik',
        'slug' => 'artikel-publik',
        'meta_title' => 'SEO Artikel Publik',
        'author_id' => $user->id,
    ]);

    $draft = Post::factory()->draft()->create([
        'title' => 'Artikel Draf',
        'slug' => 'artikel-draf',
        'author_id' => $user->id,
    ]);

    $this->get(route('blog.show', $published->slug))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('blog/show')
            ->where('post.slug', 'artikel-publik')
            ->where('post.meta_title', 'SEO Artikel Publik')
            ->where('isPreview', false),
        );

    $this->get(route('blog.show', $draft->slug))
        ->assertNotFound();

    $this->actingAs($user)
        ->get(route('blog.show', $draft->slug))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('blog/show')
            ->where('post.slug', 'artikel-draf')
            ->where('isPreview', true),
        );
});
