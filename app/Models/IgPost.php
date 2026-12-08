<?php

namespace App\Models;

use App\Enums\IgPostFormat;
use App\Enums\IgPostPillar;
use App\Enums\IgPostStatus;
use Database\Factories\IgPostFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $title
 * @property string|null $caption
 * @property string|null $hashtags
 * @property IgPostFormat $format
 * @property IgPostPillar $pillar
 * @property IgPostStatus $status
 * @property Carbon|null $scheduled_at
 * @property Carbon|null $reminder_sent_at
 * @property Carbon|null $published_at
 * @property string|null $instagram_url
 * @property array<string, mixed>|null $carousel_data
 * @property int|null $copywriter_id
 * @property int|null $designer_id
 * @property int $created_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'title',
    'caption',
    'hashtags',
    'format',
    'pillar',
    'status',
    'scheduled_at',
    'reminder_sent_at',
    'published_at',
    'instagram_url',
    'carousel_data',
    'copywriter_id',
    'designer_id',
    'created_by',
])]
class IgPost extends Model
{
    /** @use HasFactory<IgPostFactory> */
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'format' => IgPostFormat::class,
            'pillar' => IgPostPillar::class,
            'status' => IgPostStatus::class,
            'scheduled_at' => 'datetime',
            'reminder_sent_at' => 'datetime',
            'published_at' => 'datetime',
            'carousel_data' => 'array',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function copywriter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'copywriter_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function designer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'designer_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * @return HasMany<IgPostMedia, $this>
     */
    public function media(): HasMany
    {
        return $this->hasMany(IgPostMedia::class)->orderBy('sort_order');
    }
}
