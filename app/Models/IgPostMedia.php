<?php

namespace App\Models;

use Database\Factories\IgPostMediaFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;

/**
 * @property int $id
 * @property int $ig_post_id
 * @property string $file_path
 * @property string $file_name
 * @property int $sort_order
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read string $url
 */
#[Fillable(['ig_post_id', 'file_path', 'file_name', 'sort_order'])]
class IgPostMedia extends Model
{
    /** @use HasFactory<IgPostMediaFactory> */
    use HasFactory;

    protected $table = 'ig_post_media';

    /** @var list<string> */
    protected $appends = ['url'];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<IgPost, $this>
     */
    public function post(): BelongsTo
    {
        return $this->belongsTo(IgPost::class, 'ig_post_id');
    }

    public function getUrlAttribute(): string
    {
        $disk = (string) config('filesystems.media_disk', 'public');

        return Storage::disk($disk)->url($this->file_path);
    }
}
