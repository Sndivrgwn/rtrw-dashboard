<?php

namespace Database\Factories;

use App\Enums\ProjectStatus;
use App\Enums\ProjectType;
use App\Models\Project;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Project>
 */
class ProjectFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->words(3, true),
            'type' => fake()->randomElement(ProjectType::cases()),
            'status' => ProjectStatus::InProgress,
            'progress' => fake()->numberBetween(10, 90),
            'external_link' => fake()->url(),
            'deadline' => now()->addDays(fake()->numberBetween(7, 45))->toDateString(),
        ];
    }

    public function completed(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => ProjectStatus::Completed,
            'progress' => 100,
        ]);
    }
}
