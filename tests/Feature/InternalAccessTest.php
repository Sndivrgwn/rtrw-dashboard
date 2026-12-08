<?php

use App\Enums\UserRole;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;

test('public registration routes are disabled', function () {
    $this->get('/register')->assertNotFound();
    $this->post('/register', [
        'name' => 'Outsider',
        'email' => 'outsider@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ])->assertNotFound();
});

test('guests are redirected to login for studio module pages', function (string $routeName) {
    $this->get(route($routeName))->assertRedirect(route('login'));
})->with([
    'dashboard',
    'ig-scheduler.index',
    'projects.index',
    'team.index',
]);

test('authenticated team members can access all studio module pages', function (string $routeName) {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route($routeName))
        ->assertOk();
})->with([
    'dashboard',
    'ig-scheduler.index',
    'projects.index',
    'team.index',
]);

test('user role helper distinguishes super admin and core team', function () {
    $admin = User::factory()->admin()->create();
    $member = User::factory()->create();

    expect($admin->isAdmin())->toBeTrue()
        ->and($admin->role)->toBe(UserRole::Admin)
        ->and($member->isAdmin())->toBeFalse()
        ->and($member->role)->toBe(UserRole::Member);
});

test('database seeder creates the five internal studio team members idempotently', function () {
    $this->seed(DatabaseSeeder::class);
    $this->seed(DatabaseSeeder::class);

    expect(User::query()->count())->toBe(5)
        ->and(User::query()->where('role', UserRole::Admin)->count())->toBe(1)
        ->and(User::query()->where('role', UserRole::Member)->count())->toBe(4);
});
