import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\ApiDocsController::index
 * @see app/Http/Controllers/ApiDocsController.php:16
 * @route '/doc/api'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/doc/api',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ApiDocsController::index
 * @see app/Http/Controllers/ApiDocsController.php:16
 * @route '/doc/api'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ApiDocsController::index
 * @see app/Http/Controllers/ApiDocsController.php:16
 * @route '/doc/api'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ApiDocsController::index
 * @see app/Http/Controllers/ApiDocsController.php:16
 * @route '/doc/api'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ApiDocsController::index
 * @see app/Http/Controllers/ApiDocsController.php:16
 * @route '/doc/api'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ApiDocsController::index
 * @see app/Http/Controllers/ApiDocsController.php:16
 * @route '/doc/api'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ApiDocsController::index
 * @see app/Http/Controllers/ApiDocsController.php:16
 * @route '/doc/api'
 */
        indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index.form = indexForm
/**
* @see \App\Http\Controllers\ApiDocsController::openapi
 * @see app/Http/Controllers/ApiDocsController.php:39
 * @route '/doc/api/openapi.json'
 */
export const openapi = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: openapi.url(options),
    method: 'get',
})

openapi.definition = {
    methods: ["get","head"],
    url: '/doc/api/openapi.json',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ApiDocsController::openapi
 * @see app/Http/Controllers/ApiDocsController.php:39
 * @route '/doc/api/openapi.json'
 */
openapi.url = (options?: RouteQueryOptions) => {
    return openapi.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ApiDocsController::openapi
 * @see app/Http/Controllers/ApiDocsController.php:39
 * @route '/doc/api/openapi.json'
 */
openapi.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: openapi.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ApiDocsController::openapi
 * @see app/Http/Controllers/ApiDocsController.php:39
 * @route '/doc/api/openapi.json'
 */
openapi.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: openapi.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ApiDocsController::openapi
 * @see app/Http/Controllers/ApiDocsController.php:39
 * @route '/doc/api/openapi.json'
 */
    const openapiForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: openapi.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ApiDocsController::openapi
 * @see app/Http/Controllers/ApiDocsController.php:39
 * @route '/doc/api/openapi.json'
 */
        openapiForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: openapi.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ApiDocsController::openapi
 * @see app/Http/Controllers/ApiDocsController.php:39
 * @route '/doc/api/openapi.json'
 */
        openapiForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: openapi.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    openapi.form = openapiForm
const ApiDocsController = { index, openapi }

export default ApiDocsController