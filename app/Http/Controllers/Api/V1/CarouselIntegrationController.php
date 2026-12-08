<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\IgPostFormat;
use App\Enums\IgPostPillar;
use App\Enums\IgPostStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\StoreIntegrationIgPostMediaRequest;
use App\Http\Requests\Api\StoreIntegrationIgPostRequest;
use App\Http\Requests\Api\UpdateIntegrationCarouselDataRequest;
use App\Http\Resources\IgPostIntegrationResource;
use App\Models\IgPost;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class CarouselIntegrationController extends Controller
{
    /**
     * List non-published IG posts so Carousel Maker can attach or load an existing post.
     */
    public function index(): AnonymousResourceCollection
    {
        $posts = IgPost::query()
            ->withCount('media')
            ->where('status', '!=', IgPostStatus::Published)
            ->orderByRaw('CASE WHEN scheduled_at IS NULL THEN 1 ELSE 0 END')
            ->orderBy('scheduled_at')
            ->latest('id')
            ->limit(50)
            ->get();

        return IgPostIntegrationResource::collection($posts);
    }

    /**
     * Fetch a single IG post including its editable carousel_data JSON and slides.
     */
    public function show(IgPost $igPost): IgPostIntegrationResource
    {
        $igPost->load('media');

        return new IgPostIntegrationResource($igPost);
    }

    /**
     * Create a new IG post along with exported carousel slides and/or editable carousel_data JSON.
     */
    public function store(StoreIntegrationIgPostRequest $request): JsonResponse
    {
        $validated = $request->validated();
        /** @var list<UploadedFile> $slides */
        $slides = $request->file('slides', []);
        /** @var array<string, mixed>|null $carouselData */
        $carouselData = $validated['carousel_data'] ?? null;

        $defaultCreatorId = User::query()
            ->where('role', UserRole::Admin)
            ->value('id') ?? User::query()->value('id');

        abort_if($defaultCreatorId === null, 422, 'No internal studio user exists to own the created post.');

        $captionFromJson = is_array($carouselData) && isset($carouselData['caption']) && is_string($carouselData['caption'])
            ? $carouselData['caption']
            : null;

        /** @var IgPost $post */
        $post = DB::transaction(function () use ($validated, $slides, $carouselData, $captionFromJson, $defaultCreatorId): IgPost {
            $post = IgPost::query()->create([
                'title' => $validated['title'],
                'caption' => $validated['caption'] ?? $captionFromJson,
                'hashtags' => $validated['hashtags'] ?? null,
                'format' => $validated['format'] ?? IgPostFormat::Carousel->value,
                'pillar' => $validated['pillar'] ?? IgPostPillar::Education->value,
                'status' => $validated['status'] ?? IgPostStatus::Draft->value,
                'scheduled_at' => $validated['scheduled_at'] ?? null,
                'carousel_data' => $carouselData,
                'created_by' => $defaultCreatorId,
            ]);

            $disk = (string) config('filesystems.media_disk', 'public');

            foreach ($slides as $index => $slide) {
                $storedPath = $slide->store("ig-posts/{$post->id}", $disk);

                if ($storedPath !== false) {
                    $post->media()->create([
                        'file_path' => $storedPath,
                        'file_name' => $slide->getClientOriginalName(),
                        'sort_order' => $index,
                    ]);
                }
            }

            return $post;
        });

        $post->load('media');

        return (new IgPostIntegrationResource($post))
            ->additional(['message' => 'IG post created successfully.'])
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Save editable carousel_data JSON on an existing IG post (draft save without image render).
     */
    public function updateCarouselData(UpdateIntegrationCarouselDataRequest $request, IgPost $igPost): JsonResponse
    {
        /** @var array<string, mixed> $carouselData */
        $carouselData = $request->validated('carousel_data');
        $payload = ['carousel_data' => $carouselData];

        if ($request->boolean('sync_meta')) {
            if (isset($carouselData['title']) && is_string($carouselData['title']) && $carouselData['title'] !== '') {
                $payload['title'] = mb_substr($carouselData['title'], 0, 255);
            }

            if (isset($carouselData['caption']) && is_string($carouselData['caption'])) {
                $payload['caption'] = mb_substr($carouselData['caption'], 0, 2200);
            }
        }

        $igPost->update($payload);
        $igPost->load('media');

        return (new IgPostIntegrationResource($igPost))
            ->additional(['message' => 'Carousel JSON saved successfully.'])
            ->response()
            ->setStatusCode(200);
    }

    /**
     * Attach (or replace) carousel slides on an existing IG post, optionally saving carousel_data JSON too.
     */
    public function storeMedia(StoreIntegrationIgPostMediaRequest $request, IgPost $igPost): JsonResponse
    {
        /** @var list<UploadedFile> $slides */
        $slides = $request->file('slides', []);
        $replace = $request->boolean('replace');
        $disk = (string) config('filesystems.media_disk', 'public');
        /** @var array<string, mixed>|null $carouselData */
        $carouselData = $request->validated('carousel_data');

        DB::transaction(function () use ($igPost, $slides, $replace, $disk, $carouselData, $request): void {
            if ($carouselData !== null) {
                $postUpdate = ['carousel_data' => $carouselData];

                if ($request->boolean('sync_meta')) {
                    if (isset($carouselData['title']) && is_string($carouselData['title']) && $carouselData['title'] !== '') {
                        $postUpdate['title'] = mb_substr($carouselData['title'], 0, 255);
                    }

                    if (isset($carouselData['caption']) && is_string($carouselData['caption'])) {
                        $postUpdate['caption'] = mb_substr($carouselData['caption'], 0, 2200);
                    }
                }

                $igPost->update($postUpdate);
            }

            if ($replace) {
                $existing = $igPost->media()->get();
                foreach ($existing as $media) {
                    Storage::disk($disk)->delete($media->file_path);
                }
                $igPost->media()->delete();
                $nextOrder = 0;
            } else {
                $nextOrder = ((int) $igPost->media()->max('sort_order')) + ($igPost->media()->exists() ? 1 : 0);
            }

            foreach ($slides as $slide) {
                $storedPath = $slide->store("ig-posts/{$igPost->id}", $disk);

                if ($storedPath !== false) {
                    $igPost->media()->create([
                        'file_path' => $storedPath,
                        'file_name' => $slide->getClientOriginalName(),
                        'sort_order' => $nextOrder++,
                    ]);
                }
            }
        });

        $igPost->load('media');

        return (new IgPostIntegrationResource($igPost))
            ->additional(['message' => 'Carousel slides uploaded successfully.'])
            ->response()
            ->setStatusCode(200);
    }
}
