import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::index
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:27
 * @route '/api/v1/integrations/ig-posts'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/api/v1/integrations/ig-posts',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::index
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:27
 * @route '/api/v1/integrations/ig-posts'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::index
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:27
 * @route '/api/v1/integrations/ig-posts'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::index
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:27
 * @route '/api/v1/integrations/ig-posts'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::index
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:27
 * @route '/api/v1/integrations/ig-posts'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::index
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:27
 * @route '/api/v1/integrations/ig-posts'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::index
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:27
 * @route '/api/v1/integrations/ig-posts'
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
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::show
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:44
 * @route '/api/v1/integrations/ig-posts/{igPost}'
 */
export const show = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/api/v1/integrations/ig-posts/{igPost}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::show
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:44
 * @route '/api/v1/integrations/ig-posts/{igPost}'
 */
show.url = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return show.definition.url
            .replace('{igPost}', parsedArgs.igPost.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::show
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:44
 * @route '/api/v1/integrations/ig-posts/{igPost}'
 */
show.get = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::show
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:44
 * @route '/api/v1/integrations/ig-posts/{igPost}'
 */
show.head = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::show
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:44
 * @route '/api/v1/integrations/ig-posts/{igPost}'
 */
    const showForm = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::show
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:44
 * @route '/api/v1/integrations/ig-posts/{igPost}'
 */
        showForm.get = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::show
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:44
 * @route '/api/v1/integrations/ig-posts/{igPost}'
 */
        showForm.head = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    show.form = showForm
/**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::store
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:54
 * @route '/api/v1/integrations/ig-posts'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/api/v1/integrations/ig-posts',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::store
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:54
 * @route '/api/v1/integrations/ig-posts'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::store
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:54
 * @route '/api/v1/integrations/ig-posts'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::store
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:54
 * @route '/api/v1/integrations/ig-posts'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::store
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:54
 * @route '/api/v1/integrations/ig-posts'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::updateCarouselData
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:114
 * @route '/api/v1/integrations/ig-posts/{igPost}/carousel-data'
 */
export const updateCarouselData = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updateCarouselData.url(args, options),
    method: 'put',
})

updateCarouselData.definition = {
    methods: ["put"],
    url: '/api/v1/integrations/ig-posts/{igPost}/carousel-data',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::updateCarouselData
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:114
 * @route '/api/v1/integrations/ig-posts/{igPost}/carousel-data'
 */
updateCarouselData.url = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return updateCarouselData.definition.url
            .replace('{igPost}', parsedArgs.igPost.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::updateCarouselData
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:114
 * @route '/api/v1/integrations/ig-posts/{igPost}/carousel-data'
 */
updateCarouselData.put = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updateCarouselData.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::updateCarouselData
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:114
 * @route '/api/v1/integrations/ig-posts/{igPost}/carousel-data'
 */
    const updateCarouselDataForm = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updateCarouselData.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::updateCarouselData
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:114
 * @route '/api/v1/integrations/ig-posts/{igPost}/carousel-data'
 */
        updateCarouselDataForm.put = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updateCarouselData.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    updateCarouselData.form = updateCarouselDataForm
/**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::storeMedia
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:142
 * @route '/api/v1/integrations/ig-posts/{igPost}/media'
 */
export const storeMedia = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeMedia.url(args, options),
    method: 'post',
})

storeMedia.definition = {
    methods: ["post"],
    url: '/api/v1/integrations/ig-posts/{igPost}/media',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::storeMedia
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:142
 * @route '/api/v1/integrations/ig-posts/{igPost}/media'
 */
storeMedia.url = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return storeMedia.definition.url
            .replace('{igPost}', parsedArgs.igPost.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::storeMedia
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:142
 * @route '/api/v1/integrations/ig-posts/{igPost}/media'
 */
storeMedia.post = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeMedia.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::storeMedia
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:142
 * @route '/api/v1/integrations/ig-posts/{igPost}/media'
 */
    const storeMediaForm = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storeMedia.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\CarouselIntegrationController::storeMedia
 * @see app/Http/Controllers/Api/V1/CarouselIntegrationController.php:142
 * @route '/api/v1/integrations/ig-posts/{igPost}/media'
 */
        storeMediaForm.post = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storeMedia.url(args, options),
            method: 'post',
        })
    
    storeMedia.form = storeMediaForm
const CarouselIntegrationController = { index, show, store, updateCarouselData, storeMedia }

export default CarouselIntegrationController