<?php

namespace Database\Factories;

use App\Enums\CalendarEventCategory;
use App\Models\CalendarEvent;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<CalendarEvent>
 */
class CalendarEventFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $startsAt = fake()->dateTimeBetween('now', '+21 days');

        return [
            'title' => fake()->sentence(4),
            'description' => fake()->optional()->paragraph(),
            'category' => fake()->randomElement(CalendarEventCategory::cases()),
            'starts_at' => $startsAt,
            'ends_at' => null,
            'all_day' => fake()->boolean(30),
            'location' => fake()->optional()->city(),
            'created_by' => User::factory(),
        ];
    }
}
