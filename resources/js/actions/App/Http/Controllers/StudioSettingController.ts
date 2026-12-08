import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StudioSettingController::update
 * @see app/Http/Controllers/StudioSettingController.php:18
 * @route '/team/settings/webhooks'
 */
export const update = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/team/settings/webhooks',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\StudioSettingController::update
 * @see app/Http/Controllers/StudioSettingController.php:18
 * @route '/team/settings/webhooks'
 */
update.url = (options?: RouteQueryOptions) => {
    return update.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudioSettingController::update
 * @see app/Http/Controllers/StudioSettingController.php:18
 * @route '/team/settings/webhooks'
 */
update.put = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\StudioSettingController::update
 * @see app/Http/Controllers/StudioSettingController.php:18
 * @route '/team/settings/webhooks'
 */
    const updateForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url({
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\StudioSettingController::update
 * @see app/Http/Controllers/StudioSettingController.php:18
 * @route '/team/settings/webhooks'
 */
        updateForm.put = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
/**
* @see \App\Http\Controllers\StudioSettingController::testWebhook
 * @see app/Http/Controllers/StudioSettingController.php:31
 * @route '/team/settings/webhooks/test'
 */
export const testWebhook = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: testWebhook.url(options),
    method: 'post',
})

testWebhook.definition = {
    methods: ["post"],
    url: '/team/settings/webhooks/test',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StudioSettingController::testWebhook
 * @see app/Http/Controllers/StudioSettingController.php:31
 * @route '/team/settings/webhooks/test'
 */
testWebhook.url = (options?: RouteQueryOptions) => {
    return testWebhook.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudioSettingController::testWebhook
 * @see app/Http/Controllers/StudioSettingController.php:31
 * @route '/team/settings/webhooks/test'
 */
testWebhook.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: testWebhook.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\StudioSettingController::testWebhook
 * @see app/Http/Controllers/StudioSettingController.php:31
 * @route '/team/settings/webhooks/test'
 */
    const testWebhookForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: testWebhook.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\StudioSettingController::testWebhook
 * @see app/Http/Controllers/StudioSettingController.php:31
 * @route '/team/settings/webhooks/test'
 */
        testWebhookForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: testWebhook.url(options),
            method: 'post',
        })
    
    testWebhook.form = testWebhookForm
/**
* @see \App\Http\Controllers\StudioSettingController::rotateIntegrationToken
 * @see app/Http/Controllers/StudioSettingController.php:59
 * @route '/team/settings/integration/rotate-token'
 */
export const rotateIntegrationToken = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: rotateIntegrationToken.url(options),
    method: 'post',
})

rotateIntegrationToken.definition = {
    methods: ["post"],
    url: '/team/settings/integration/rotate-token',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StudioSettingController::rotateIntegrationToken
 * @see app/Http/Controllers/StudioSettingController.php:59
 * @route '/team/settings/integration/rotate-token'
 */
rotateIntegrationToken.url = (options?: RouteQueryOptions) => {
    return rotateIntegrationToken.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudioSettingController::rotateIntegrationToken
 * @see app/Http/Controllers/StudioSettingController.php:59
 * @route '/team/settings/integration/rotate-token'
 */
rotateIntegrationToken.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: rotateIntegrationToken.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\StudioSettingController::rotateIntegrationToken
 * @see app/Http/Controllers/StudioSettingController.php:59
 * @route '/team/settings/integration/rotate-token'
 */
    const rotateIntegrationTokenForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: rotateIntegrationToken.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\StudioSettingController::rotateIntegrationToken
 * @see app/Http/Controllers/StudioSettingController.php:59
 * @route '/team/settings/integration/rotate-token'
 */
        rotateIntegrationTokenForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: rotateIntegrationToken.url(options),
            method: 'post',
        })
    
    rotateIntegrationToken.form = rotateIntegrationTokenForm
/**
* @see \App\Http\Controllers\StudioSettingController::updateBranding
 * @see app/Http/Controllers/StudioSettingController.php:76
 * @route '/team/settings/branding'
 */
export const updateBranding = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: updateBranding.url(options),
    method: 'post',
})

updateBranding.definition = {
    methods: ["post"],
    url: '/team/settings/branding',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StudioSettingController::updateBranding
 * @see app/Http/Controllers/StudioSettingController.php:76
 * @route '/team/settings/branding'
 */
updateBranding.url = (options?: RouteQueryOptions) => {
    return updateBranding.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudioSettingController::updateBranding
 * @see app/Http/Controllers/StudioSettingController.php:76
 * @route '/team/settings/branding'
 */
updateBranding.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: updateBranding.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\StudioSettingController::updateBranding
 * @see app/Http/Controllers/StudioSettingController.php:76
 * @route '/team/settings/branding'
 */
    const updateBrandingForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updateBranding.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\StudioSettingController::updateBranding
 * @see app/Http/Controllers/StudioSettingController.php:76
 * @route '/team/settings/branding'
 */
        updateBrandingForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updateBranding.url(options),
            method: 'post',
        })
    
    updateBranding.form = updateBrandingForm
const StudioSettingController = { update, testWebhook, rotateIntegrationToken, updateBranding }

export default StudioSettingController