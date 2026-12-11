<?php

use App\Enums\PostStatus;
use App\Enums\UserRole;
use App\Models\Category;
use App\Models\Post;
use App\Models\StudioSetting;
use App\Models\User;

test('public blog api lists only published posts and supports category, tag, and search filters', function () {
    $author = User::factory()->create();
    $devlog = Category::factory()->create(['name' => 'Devlog', 'slug' => 'devlog']);
    $news = Category::factory()->create(['name' => 'News', 'slug' => 'news']);

    Post::factory()->published()->create([
        'title' => 'Godot Combat API Article',
        'tags' => ['godot', 'gamedev'],
        'category_id' => $devlog->id,
        'author_id' => $author->id,
    ]);

    Post::factory()->published()->create([
        'title' => 'Studio Update',
        'tags' => ['studio'],
        'category_id' => $news->id,
        'author_id' => $author->id,
    ]);

    Post::factory()->draft()->create([
        'title' => 'Unpublished Secret Draft',
        'category_id' => $devlog->id,
        'author_id' => $author->id,
    ]);

    $this->getJson(route('api.v1.blog.posts.index'))
        ->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonStructure(['data', 'links', 'meta']);

    $this->getJson(route('api.v1.blog.posts.index', [
        'category' => 'devlog',
        'tag' => 'godot',
        'search' => 'Combat',
    ]))
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.title', 'Godot Combat API Article');
});

test('public blog api returns single published post by slug and 404 for drafts', function () {
    $author = User::factory()->create();

    $published = Post::factory()->published()->create([
        'title' => 'Public API Post',
        'slug' => 'public-api-post',
        'author_id' => $author->id,
    ]);

    $draft = Post::factory()->draft()->create([
        'title' => 'Draft API Post',
        'slug' => 'draft-api-post',
        'author_id' => $author->id,
    ]);

    $this->getJson(route('api.v1.blog.posts.show', $published->slug))
        ->assertOk()
        ->assertJsonPath('data.slug', 'public-api-post')
        ->assertJsonStructure([
            'data' => ['id', 'title', 'slug', 'content', 'seo' => ['meta_title', 'meta_description'], 'reading_time_minutes'],
        ]);

    $this->getJson(route('api.v1.blog.posts.show', $draft->slug))
        ->assertNotFound();
});

test('public blog api lists categories with published post counts', function () {
    $author = User::factory()->create();
    $category = Category::factory()->create(['name' => 'Engineering', 'slug' => 'engineering']);

    Post::factory()->published()->create(['category_id' => $category->id, 'author_id' => $author->id]);
    Post::factory()->draft()->create(['category_id' => $category->id, 'author_id' => $author->id]);

    $this->getJson(route('api.v1.blog.categories.index'))
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.slug', 'engineering')
        ->assertJsonPath('data.0.posts_count', 1);
});

test('blog management api requires integration token and supports create, update, and delete', function () {
    User::factory()->create(['role' => UserRole::Admin]);
    $settings = StudioSetting::current();
    $settings->update(['integration_api_token' => 'rtrw_blog_secret_token']);

    $this->postJson(route('api.v1.integrations.blog.posts.store'), [
        'title' => 'No Auth Post',
        'content' => '<p>Blocked</p>',
    ])->assertUnauthorized();

    $createResponse = $this->withToken('rtrw_blog_secret_token')
        ->postJson(route('api.v1.integrations.blog.posts.store'), [
            'title' => 'Artikel via API',
            'content' => '<p>Konten aman</p><script>alert(1)</script>',
            'status' => PostStatus::Draft->value,
            'tags' => ['api', 'automation'],
        ])
        ->assertCreated()
        ->assertJsonPath('data.slug', 'artikel-via-api')
        ->assertJsonPath('data.status', 'DRAFT');

    $postId = (int) $createResponse->json('data.id');
    $post = Post::query()->findOrFail($postId);
    expect($post->content)->not->toContain('<script>');

    $this->withToken('rtrw_blog_secret_token')
        ->putJson(route('api.v1.integrations.blog.posts.update', $postId), [
            'status' => PostStatus::Published->value,
            'title' => 'Artikel via API Updated',
        ])
        ->assertOk()
        ->assertJsonPath('data.status', 'PUBLISHED')
        ->assertJsonPath('data.title', 'Artikel via API Updated');

    $post->refresh();
    expect($post->published_at)->not->toBeNull();

    $this->withToken('rtrw_blog_secret_token')
        ->deleteJson(route('api.v1.integrations.blog.posts.destroy', $postId))
        ->assertOk();

    expect(Post::query()->find($postId))->toBeNull();
});
