<?php

namespace Database\Factories;

use App\Models\IgPost;
use App\Models\IgPostMedia;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<IgPostMedia>
 */
class IgPostMediaFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $filename = fake()->slug(2).'.png';

        return [
            'ig_post_id' => IgPost::factory(),
            'file_path' => 'ig-posts/'.$filename,
            'file_name' => $filename,
            'sort_order' => 0,
        ];
    }
}
