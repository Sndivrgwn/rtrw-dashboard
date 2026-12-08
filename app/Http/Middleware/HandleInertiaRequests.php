<?php

namespace App\Http\Middleware;

use App\Models\StudioSetting;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $request->user(),
            ],
            'branding' => function (): array {
                try {
                    $settings = StudioSetting::query()
                        ->select(['logo_path', 'favicon_path'])
                        ->first();

                    return [
                        'logo_url' => $settings?->logo_path,
                        'favicon_url' => $settings?->favicon_path,
                    ];
                } catch (\Throwable) {
                    return [
                        'logo_url' => null,
                        'favicon_url' => null,
                    ];
                }
            },
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }
}
