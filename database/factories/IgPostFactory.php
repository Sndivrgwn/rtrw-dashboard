<?php

namespace Database\Factories;

use App\Enums\IgPostFormat;
use App\Enums\IgPostPillar;
use App\Enums\IgPostStatus;
use App\Models\IgPost;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<IgPost>
 */
class IgPostFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'title' => fake()->sentence(5),
            'caption' => fake()->paragraph(2),
            'hashtags' => '#rtrwstudio #gamedev #indiegame #webdev',
            'format' => fake()->randomElement(IgPostFormat::cases()),
            'pillar' => fake()->randomElement(IgPostPillar::cases()),
            'status' => IgPostStatus::Draft,
            'scheduled_at' => now()->addDays(fake()->numberBetween(1, 14))->setTime(19, 0),
            'published_at' => null,
            'instagram_url' => null,
            'copywriter_id' => User::factory(),
            'designer_id' => User::factory(),
            'created_by' => User::factory(),
        ];
    }

    public function scheduled(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => IgPostStatus::Scheduled,
            'scheduled_at' => now()->addDays(2)->setTime(19, 0),
        ]);
    }

    public function published(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => IgPostStatus::Published,
            'published_at' => now()->subDay(),
        ]);
    }
}
