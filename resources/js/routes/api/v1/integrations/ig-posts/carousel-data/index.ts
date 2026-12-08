import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::update
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:114
 * @route '/api/v1/integrations/ig-posts/{igPost}/carousel-data'
 */
export const update = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/api/v1/integrations/ig-posts/{igPost}/carousel-data',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::update
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:114
 * @route '/api/v1/integrations/ig-posts/{igPost}/carousel-data'
 */
update.url = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return update.definition.url
            .replace('{igPost}', parsedArgs.igPost.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::update
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:114
 * @route '/api/v1/integrations/ig-posts/{igPost}/carousel-data'
 */
update.put = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::update
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:114
 * @route '/api/v1/integrations/ig-posts/{igPost}/carousel-data'
 */
    const updateForm = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::update
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:114
 * @route '/api/v1/integrations/ig-posts/{igPost}/carousel-data'
 */
        updateForm.put = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
const carouselData = {
    update: Object.assign(update, update),
}

export default carouselData