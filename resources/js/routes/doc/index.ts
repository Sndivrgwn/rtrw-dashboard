import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
import api3b9ccf from './api'
/**
* @see \App\Http\Controllers\ApiDocsController::api
 * @see app/Http/Controllers/ApiDocsController.php:16
 * @route '/doc/api'
 */
export const api = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: api.url(options),
    method: 'get',
})

api.definition = {
    methods: ["get","head"],
    url: '/doc/api',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ApiDocsController::api
 * @see app/Http/Controllers/ApiDocsController.php:16
 * @route '/doc/api'
 */
api.url = (options?: RouteQueryOptions) => {
    return api.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ApiDocsController::api
 * @see app/Http/Controllers/ApiDocsController.php:16
 * @route '/doc/api'
 */
api.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: api.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ApiDocsController::api
 * @see app/Http/Controllers/ApiDocsController.php:16
 * @route '/doc/api'
 */
api.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: api.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ApiDocsController::api
 * @see app/Http/Controllers/ApiDocsController.php:16
 * @route '/doc/api'
 */
    const apiForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: api.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ApiDocsController::api
 * @see app/Http/Controllers/ApiDocsController.php:16
 * @route '/doc/api'
 */
        apiForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: api.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ApiDocsController::api
 * @see app/Http/Controllers/ApiDocsController.php:16
 * @route '/doc/api'
 */
        apiForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: api.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    api.form = apiForm
const doc = {
    api: Object.assign(api, api3b9ccf),
}

export default doc