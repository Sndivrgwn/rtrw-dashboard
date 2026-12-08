import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
import media from './media'
/**
* @see \App\Http\Controllers\IgPostController::store
 * @see app/Http/Controllers/IgPostController.php:67
 * @route '/ig-scheduler/posts'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/ig-scheduler/posts',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\IgPostController::store
 * @see app/Http/Controllers/IgPostController.php:67
 * @route '/ig-scheduler/posts'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\IgPostController::store
 * @see app/Http/Controllers/IgPostController.php:67
 * @route '/ig-scheduler/posts'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\IgPostController::store
 * @see app/Http/Controllers/IgPostController.php:67
 * @route '/ig-scheduler/posts'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\IgPostController::store
 * @see app/Http/Controllers/IgPostController.php:67
 * @route '/ig-scheduler/posts'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\IgPostController::update
 * @see app/Http/Controllers/IgPostController.php:105
 * @route '/ig-scheduler/posts/{igPost}'
 */
export const update = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/ig-scheduler/posts/{igPost}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\IgPostController::update
 * @see app/Http/Controllers/IgPostController.php:105
 * @route '/ig-scheduler/posts/{igPost}'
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
* @see \App\Http\Controllers\IgPostController::update
 * @see app/Http/Controllers/IgPostController.php:105
 * @route '/ig-scheduler/posts/{igPost}'
 */
update.put = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\IgPostController::update
 * @see app/Http/Controllers/IgPostController.php:105
 * @route '/ig-scheduler/posts/{igPost}'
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
* @see \App\Http\Controllers\IgPostController::update
 * @see app/Http/Controllers/IgPostController.php:105
 * @route '/ig-scheduler/posts/{igPost}'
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
/**
* @see \App\Http\Controllers\IgPostController::status
 * @see app/Http/Controllers/IgPostController.php:123
 * @route '/ig-scheduler/posts/{igPost}/status'
 */
export const status = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: status.url(args, options),
    method: 'patch',
})

status.definition = {
    methods: ["patch"],
    url: '/ig-scheduler/posts/{igPost}/status',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\IgPostController::status
 * @see app/Http/Controllers/IgPostController.php:123
 * @route '/ig-scheduler/posts/{igPost}/status'
 */
status.url = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return status.definition.url
            .replace('{igPost}', parsedArgs.igPost.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\IgPostController::status
 * @see app/Http/Controllers/IgPostController.php:123
 * @route '/ig-scheduler/posts/{igPost}/status'
 */
status.patch = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: status.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\IgPostController::status
 * @see app/Http/Controllers/IgPostController.php:123
 * @route '/ig-scheduler/posts/{igPost}/status'
 */
    const statusForm = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: status.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\IgPostController::status
 * @see app/Http/Controllers/IgPostController.php:123
 * @route '/ig-scheduler/posts/{igPost}/status'
 */
        statusForm.patch = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: status.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    status.form = statusForm
/**
* @see \App\Http\Controllers\IgPostController::destroy
 * @see app/Http/Controllers/IgPostController.php:143
 * @route '/ig-scheduler/posts/{igPost}'
 */
export const destroy = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/ig-scheduler/posts/{igPost}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\IgPostController::destroy
 * @see app/Http/Controllers/IgPostController.php:143
 * @route '/ig-scheduler/posts/{igPost}'
 */
destroy.url = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return destroy.definition.url
            .replace('{igPost}', parsedArgs.igPost.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\IgPostController::destroy
 * @see app/Http/Controllers/IgPostController.php:143
 * @route '/ig-scheduler/posts/{igPost}'
 */
destroy.delete = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\IgPostController::destroy
 * @see app/Http/Controllers/IgPostController.php:143
 * @route '/ig-scheduler/posts/{igPost}'
 */
    const destroyForm = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\IgPostController::destroy
 * @see app/Http/Controllers/IgPostController.php:143
 * @route '/ig-scheduler/posts/{igPost}'
 */
        destroyForm.delete = (args: { igPost: number | { id: number } } | [igPost: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroy.form = destroyForm
const posts = {
    store: Object.assign(store, store),
update: Object.assign(update, update),
status: Object.assign(status, status),
destroy: Object.assign(destroy, destroy),
media: Object.assign(media, media),
}

export default posts