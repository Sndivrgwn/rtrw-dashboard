import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StudioSettingController::update
 * @see app/Http/Controllers/StudioSettingController.php:15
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
 * @see app/Http/Controllers/StudioSettingController.php:15
 * @route '/team/settings/webhooks'
 */
update.url = (options?: RouteQueryOptions) => {
    return update.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudioSettingController::update
 * @see app/Http/Controllers/StudioSettingController.php:15
 * @route '/team/settings/webhooks'
 */
update.put = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\StudioSettingController::update
 * @see app/Http/Controllers/StudioSettingController.php:15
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
 * @see app/Http/Controllers/StudioSettingController.php:15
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
* @see \App\Http\Controllers\StudioSettingController::test
 * @see app/Http/Controllers/StudioSettingController.php:28
 * @route '/team/settings/webhooks/test'
 */
export const test = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: test.url(options),
    method: 'post',
})

test.definition = {
    methods: ["post"],
    url: '/team/settings/webhooks/test',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StudioSettingController::test
 * @see app/Http/Controllers/StudioSettingController.php:28
 * @route '/team/settings/webhooks/test'
 */
test.url = (options?: RouteQueryOptions) => {
    return test.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudioSettingController::test
 * @see app/Http/Controllers/StudioSettingController.php:28
 * @route '/team/settings/webhooks/test'
 */
test.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: test.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\StudioSettingController::test
 * @see app/Http/Controllers/StudioSettingController.php:28
 * @route '/team/settings/webhooks/test'
 */
    const testForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: test.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\StudioSettingController::test
 * @see app/Http/Controllers/StudioSettingController.php:28
 * @route '/team/settings/webhooks/test'
 */
        testForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: test.url(options),
            method: 'post',
        })
    
    test.form = testForm
const webhooks = {
    update: Object.assign(update, update),
test: Object.assign(test, test),
}

export default webhooks