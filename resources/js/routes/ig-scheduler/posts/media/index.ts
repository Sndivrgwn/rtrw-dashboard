import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\IgPostMediaController::store
 * @see app/Http/Controllers/IgPostMediaController.php:20
 * @route '/ig-scheduler/posts/{igPost}/media'
 */
export const store = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/ig-scheduler/posts/{igPost}/media',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\IgPostMediaController::store
 * @see app/Http/Controllers/IgPostMediaController.php:20
 * @route '/ig-scheduler/posts/{igPost}/media'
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
* @see \App\Http\Controllers\IgPostMediaController::store
 * @see app/Http/Controllers/IgPostMediaController.php:20
 * @route '/ig-scheduler/posts/{igPost}/media'
 */
store.post = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\IgPostMediaController::store
 * @see app/Http/Controllers/IgPostMediaController.php:20
 * @route '/ig-scheduler/posts/{igPost}/media'
 */
    const storeForm = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\IgPostMediaController::store
 * @see app/Http/Controllers/IgPostMediaController.php:20
 * @route '/ig-scheduler/posts/{igPost}/media'
 */
        storeForm.post = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\IgPostMediaController::reorder
 * @see app/Http/Controllers/IgPostMediaController.php:48
 * @route '/ig-scheduler/posts/{igPost}/media/reorder'
 */
export const reorder = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: reorder.url(args, options),
    method: 'patch',
})

reorder.definition = {
    methods: ["patch"],
    url: '/ig-scheduler/posts/{igPost}/media/reorder',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\IgPostMediaController::reorder
 * @see app/Http/Controllers/IgPostMediaController.php:48
 * @route '/ig-scheduler/posts/{igPost}/media/reorder'
 */
reorder.url = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return reorder.definition.url
            .replace('{igPost}', parsedArgs.igPost.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\IgPostMediaController::reorder
 * @see app/Http/Controllers/IgPostMediaController.php:48
 * @route '/ig-scheduler/posts/{igPost}/media/reorder'
 */
reorder.patch = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: reorder.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\IgPostMediaController::reorder
 * @see app/Http/Controllers/IgPostMediaController.php:48
 * @route '/ig-scheduler/posts/{igPost}/media/reorder'
 */
    const reorderForm = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: reorder.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\IgPostMediaController::reorder
 * @see app/Http/Controllers/IgPostMediaController.php:48
 * @route '/ig-scheduler/posts/{igPost}/media/reorder'
 */
        reorderForm.patch = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: reorder.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    reorder.form = reorderForm
/**
* @see \App\Http\Controllers\IgPostMediaController::destroy
 * @see app/Http/Controllers/IgPostMediaController.php:69
 * @route '/ig-scheduler/posts/{igPost}/media/{media}'
 */
export const destroy = (args: { igPost: number | { id: number }, media: number | { id: number } } | [igPost: number | { id: number }, media: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/ig-scheduler/posts/{igPost}/media/{media}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\IgPostMediaController::destroy
 * @see app/Http/Controllers/IgPostMediaController.php:69
 * @route '/ig-scheduler/posts/{igPost}/media/{media}'
 */
destroy.url = (args: { igPost: number | { id: number }, media: number | { id: number } } | [igPost: number | { id: number }, media: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    igPost: args[0],
                    media: args[1],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        igPost: typeof args.igPost === 'object'
                ? args.igPost.id
                : args.igPost,
                                media: typeof args.media === 'object'
                ? args.media.id
                : args.media,
                }

    return destroy.definition.url
            .replace('{igPost}', parsedArgs.igPost.toString())
            .replace('{media}', parsedArgs.media.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\IgPostMediaController::destroy
 * @see app/Http/Controllers/IgPostMediaController.php:69
 * @route '/ig-scheduler/posts/{igPost}/media/{media}'
 */
destroy.delete = (args: { igPost: number | { id: number }, media: number | { id: number } } | [igPost: number | { id: number }, media: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\IgPostMediaController::destroy
 * @see app/Http/Controllers/IgPostMediaController.php:69
 * @route '/ig-scheduler/posts/{igPost}/media/{media}'
 */
    const destroyForm = (args: { igPost: number | { id: number }, media: number | { id: number } } | [igPost: number | { id: number }, media: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\IgPostMediaController::destroy
 * @see app/Http/Controllers/IgPostMediaController.php:69
 * @route '/ig-scheduler/posts/{igPost}/media/{media}'
 */
        destroyForm.delete = (args: { igPost: number | { id: number }, media: number | { id: number } } | [igPost: number | { id: number }, media: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroy.form = destroyForm
/**
* @see \App\Http\Controllers\IgPostMediaController::downloadZip
 * @see app/Http/Controllers/IgPostMediaController.php:90
 * @route '/ig-scheduler/posts/{igPost}/media/download-zip'
 */
export const downloadZip = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: downloadZip.url(args, options),
    method: 'get',
})

downloadZip.definition = {
    methods: ["get","head"],
    url: '/ig-scheduler/posts/{igPost}/media/download-zip',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\IgPostMediaController::downloadZip
 * @see app/Http/Controllers/IgPostMediaController.php:90
 * @route '/ig-scheduler/posts/{igPost}/media/download-zip'
 */
downloadZip.url = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return downloadZip.definition.url
            .replace('{igPost}', parsedArgs.igPost.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\IgPostMediaController::downloadZip
 * @see app/Http/Controllers/IgPostMediaController.php:90
 * @route '/ig-scheduler/posts/{igPost}/media/download-zip'
 */
downloadZip.get = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: downloadZip.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\IgPostMediaController::downloadZip
 * @see app/Http/Controllers/IgPostMediaController.php:90
 * @route '/ig-scheduler/posts/{igPost}/media/download-zip'
 */
downloadZip.head = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: downloadZip.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\IgPostMediaController::downloadZip
 * @see app/Http/Controllers/IgPostMediaController.php:90
 * @route '/ig-scheduler/posts/{igPost}/media/download-zip'
 */
    const downloadZipForm = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: downloadZip.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\IgPostMediaController::downloadZip
 * @see app/Http/Controllers/IgPostMediaController.php:90
 * @route '/ig-scheduler/posts/{igPost}/media/download-zip'
 */
        downloadZipForm.get = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: downloadZip.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\IgPostMediaController::downloadZip
 * @see app/Http/Controllers/IgPostMediaController.php:90
 * @route '/ig-scheduler/posts/{igPost}/media/download-zip'
 */
        downloadZipForm.head = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: downloadZip.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    downloadZip.form = downloadZipForm
const media = {
    store: Object.assign(store, store),
reorder: Object.assign(reorder, reorder),
destroy: Object.assign(destroy, destroy),
downloadZip: Object.assign(downloadZip, downloadZip),
}

export default media