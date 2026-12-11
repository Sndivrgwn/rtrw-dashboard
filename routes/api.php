<?php

use App\Http\Controllers\Api\V1\BlogApiController;
use App\Http\Controllers\Api\V1\BlogIntegrationController;
use App\Http\Controllers\Api\V1\CarouselIntegrationController;
use App\Http\Middleware\EnsureCarouselIntegrationToken;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Route;

Route::prefix('v1/blog')
    ->name('api.v1.blog.')
    ->middleware(['throttle:60,1'])
    ->group(function () {
        Route::get('/posts', [BlogApiController::class, 'index'])->name('posts.index');
        Route::get('/posts/{slug}', [BlogApiController::class, 'show'])->name('posts.show');
        Route::get('/categories', [BlogApiController::class, 'categories'])->name('categories.index');
    });

Route::prefix('v1/integrations')
    ->name('api.v1.integrations.')
    ->middleware([EnsureCarouselIntegrationToken::class, 'throttle:60,1'])
    ->group(function () {
        Route::get('/ig-posts', [CarouselIntegrationController::class, 'index'])->name('ig-posts.index');
        Route::get('/ig-posts/{igPost}', [CarouselIntegrationController::class, 'show'])->name('ig-posts.show');
        Route::post('/ig-posts', [CarouselIntegrationController::class, 'store'])->name('ig-posts.store');
        Route::put('/ig-posts/{igPost}/carousel-data', [CarouselIntegrationController::class, 'updateCarouselData'])->name('ig-posts.carousel-data.update');
        Route::post('/ig-posts/{igPost}/media', [CarouselIntegrationController::class, 'storeMedia'])->name('ig-posts.media.store');

        Route::post('/blog/posts', [BlogIntegrationController::class, 'store'])->name('blog.posts.store');
        Route::put('/blog/posts/{post}', [BlogIntegrationController::class, 'update'])->name('blog.posts.update');
        Route::delete('/blog/posts/{post}', [BlogIntegrationController::class, 'destroy'])->name('blog.posts.destroy');
    });

Route::get('v1/cron/ig-reminders', function (Request $request) {
    $expectedSecret = (string) config('services.cron.secret', '');

    if ($expectedSecret === '' || ! hash_equals($expectedSecret, (string) $request->bearerToken())) {
        return response()->json(['message' => 'Unauthorized.'], 401);
    }

    Artisan::call('ig:send-reminders');

    return response()->json([
        'status' => 'ok',
        'output' => trim(Artisan::output()),
    ]);
})->name('api.v1.cron.ig-reminders');
