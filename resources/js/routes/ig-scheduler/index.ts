import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
import posts from './posts'
/**
* @see \App\Http\Controllers\IgPostController::index
 * @see app/Http/Controllers/IgPostController.php:22
 * @route '/ig-scheduler'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/ig-scheduler',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\IgPostController::index
 * @see app/Http/Controllers/IgPostController.php:22
 * @route '/ig-scheduler'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\IgPostController::index
 * @see app/Http/Controllers/IgPostController.php:22
 * @route '/ig-scheduler'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\IgPostController::index
 * @see app/Http/Controllers/IgPostController.php:22
 * @route '/ig-scheduler'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\IgPostController::index
 * @see app/Http/Controllers/IgPostController.php:22
 * @route '/ig-scheduler'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\IgPostController::index
 * @see app/Http/Controllers/IgPostController.php:22
 * @route '/ig-scheduler'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\IgPostController::index
 * @see app/Http/Controllers/IgPostController.php:22
 * @route '/ig-scheduler'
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
const igScheduler = {
    index: Object.assign(index, index),
posts: Object.assign(posts, posts),
}

export default igScheduler