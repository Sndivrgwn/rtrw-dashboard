<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\IgPostController;
use App\Http\Controllers\IgPostMediaController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\StudioSettingController;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\TeamController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    Route::prefix('ig-scheduler')->name('ig-scheduler.')->group(function () {
        Route::get('/', [IgPostController::class, 'index'])->name('index');
        Route::post('/posts', [IgPostController::class, 'store'])->name('posts.store');
        Route::put('/posts/{igPost}', [IgPostController::class, 'update'])->name('posts.update');
        Route::patch('/posts/{igPost}/status', [IgPostController::class, 'updateStatus'])->name('posts.status');
        Route::delete('/posts/{igPost}', [IgPostController::class, 'destroy'])->name('posts.destroy');

        Route::post('/posts/{igPost}/media', [IgPostMediaController::class, 'store'])->name('posts.media.store');
        Route::patch('/posts/{igPost}/media/reorder', [IgPostMediaController::class, 'reorder'])->name('posts.media.reorder');
        Route::delete('/posts/{igPost}/media/{media}', [IgPostMediaController::class, 'destroy'])->name('posts.media.destroy');
        Route::get('/posts/{igPost}/media/download-zip', [IgPostMediaController::class, 'downloadZip'])->name('posts.media.download-zip');
    });

    Route::prefix('projects')->name('projects.')->group(function () {
        Route::get('/', [ProjectController::class, 'index'])->name('index');
        Route::post('/', [ProjectController::class, 'store'])->name('store');
        Route::put('/{project}', [ProjectController::class, 'update'])->name('update');
        Route::delete('/{project}', [ProjectController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('tasks')->name('tasks.')->group(function () {
        Route::post('/', [TaskController::class, 'store'])->name('store');
        Route::put('/{task}', [TaskController::class, 'update'])->name('update');
        Route::patch('/{task}/status', [TaskController::class, 'updateStatus'])->name('status');
        Route::delete('/{task}', [TaskController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('team')->name('team.')->group(function () {
        Route::get('/', [TeamController::class, 'index'])->name('index');
        Route::post('/members', [TeamController::class, 'store'])->name('members.store');
        Route::post('/members/{member}', [TeamController::class, 'update'])->name('members.update');
        Route::delete('/members/{member}', [TeamController::class, 'destroy'])->name('members.destroy');

        Route::put('/settings/webhooks', [StudioSettingController::class, 'update'])->name('settings.webhooks.update');
        Route::post('/settings/webhooks/test', [StudioSettingController::class, 'testWebhook'])->name('settings.webhooks.test');
        Route::post('/settings/integration/rotate-token', [StudioSettingController::class, 'rotateIntegrationToken'])->name('settings.integration.rotate-token');
        Route::post('/settings/branding', [StudioSettingController::class, 'updateBranding'])->name('settings.branding.update');
    });
});

require __DIR__.'/settings.php';
