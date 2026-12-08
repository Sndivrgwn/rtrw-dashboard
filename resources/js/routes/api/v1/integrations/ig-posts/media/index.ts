import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::store
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:142
 * @route '/api/v1/integrations/ig-posts/{igPost}/media'
 */
export const store = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/api/v1/integrations/ig-posts/{igPost}/media',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::store
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:142
 * @route '/api/v1/integrations/ig-posts/{igPost}/media'
 */
store.url = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { igPost: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { igPost: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    igPost: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        igPost: typeof args.igPost === 'object'
                ? args.igPost.id
                : args.igPost,
                }

    return store.definition.url
            .replace('{igPost}', parsedArgs.igPost.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::store
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:142
 * @route '/api/v1/integrations/ig-posts/{igPost}/media'
 */
store.post = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::store
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:142
 * @route '/api/v1/integrations/ig-posts/{igPost}/media'
 */
    const storeForm = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::store
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:142
 * @route '/api/v1/integrations/ig-posts/{igPost}/media'
 */
        storeForm.post = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
const media = {
    store: Object.assign(store, store),
}

export default media