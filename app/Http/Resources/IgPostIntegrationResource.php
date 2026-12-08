<?php

namespace App\Http\Resources;

use App\Models\IgPost;
use App\Models\IgPostMedia;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin IgPost
 */
class IgPostIntegrationResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'caption' => $this->caption,
            'hashtags' => $this->hashtags,
            'format' => $this->format->value,
            'pillar' => $this->pillar->value,
            'status' => $this->status->value,
            'scheduled_at' => $this->scheduled_at?->toIso8601String(),
            'has_carousel_data' => $this->carousel_data !== null,
            'carousel_data' => $this->carousel_data,
            'slides_count' => $this->whenLoaded('media', fn () => $this->media->count(), $this->media_count ?? 0),
            'slides' => $this->whenLoaded('media', fn () => $this->media->map(
                fn (IgPostMedia $media): array => [
                    'id' => $media->id,
                    'file_name' => $media->file_name,
                    'sort_order' => $media->sort_order,
                    'url' => $media->url,
                ],
            )->values()),
            'dashboard_url' => route('ig-scheduler.index'),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
