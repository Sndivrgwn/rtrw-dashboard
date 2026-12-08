<?php

namespace App\Http\Middleware;

use App\Models\StudioSetting;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureCarouselIntegrationToken
{
    /**
     * Handle an incoming integration API request.
     *
     * Accepts either `Authorization: Bearer <token>` or `X-Studio-Token: <token>`.
     *
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $expectedToken = StudioSetting::current()->integration_api_token;

        if (! is_string($expectedToken) || $expectedToken === '') {
            return response()->json([
                'message' => 'Integration API token has not been configured in Studio Settings.',
            ], 503);
        }

        $providedToken = $request->bearerToken() ?? $request->header('X-Studio-Token');

        if (! is_string($providedToken) || $providedToken === '' || ! hash_equals($expectedToken, $providedToken)) {
            return response()->json([
                'message' => 'Unauthorized. Provide a valid Bearer token or X-Studio-Token header.',
            ], 401);
        }

        return $next($request);
    }
}
