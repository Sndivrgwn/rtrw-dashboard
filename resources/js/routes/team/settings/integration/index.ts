import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StudioSettingController::rotateToken
 * @see app/Http/Controllers/StudioSettingController.php:59
 * @route '/team/settings/integration/rotate-token'
 */
export const rotateToken = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: rotateToken.url(options),
    method: 'post',
})

rotateToken.definition = {
    methods: ["post"],
    url: '/team/settings/integration/rotate-token',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StudioSettingController::rotateToken
 * @see app/Http/Controllers/StudioSettingController.php:59
 * @route '/team/settings/integration/rotate-token'
 */
rotateToken.url = (options?: RouteQueryOptions) => {
    return rotateToken.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudioSettingController::rotateToken
 * @see app/Http/Controllers/StudioSettingController.php:59
 * @route '/team/settings/integration/rotate-token'
 */
rotateToken.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: rotateToken.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\StudioSettingController::rotateToken
 * @see app/Http/Controllers/StudioSettingController.php:59
 * @route '/team/settings/integration/rotate-token'
 */
    const rotateTokenForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: rotateToken.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\StudioSettingController::rotateToken
 * @see app/Http/Controllers/StudioSettingController.php:59
 * @route '/team/settings/integration/rotate-token'
 */
        rotateTokenForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: rotateToken.url(options),
            method: 'post',
        })
    
    rotateToken.form = rotateTokenForm
const integration = {
    rotateToken: Object.assign(rotateToken, rotateToken),
}

export default integration