import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\V1\BlogApiController::index
 * @see app/Http/Controllers/Api/V1/BlogApiController.php:18
 * @route '/api/v1/blog/posts'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/api/v1/blog/posts',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\BlogApiController::index
 * @see app/Http/Controllers/Api/V1/BlogApiController.php:18
 * @route '/api/v1/blog/posts'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\BlogApiController::index
 * @see app/Http/Controllers/Api/V1/BlogApiController.php:18
 * @route '/api/v1/blog/posts'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\BlogApiController::index
 * @see app/Http/Controllers/Api/V1/BlogApiController.php:18
 * @route '/api/v1/blog/posts'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\BlogApiController::index
 * @see app/Http/Controllers/Api/V1/BlogApiController.php:18
 * @route '/api/v1/blog/posts'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\BlogApiController::index
 * @see app/Http/Controllers/Api/V1/BlogApiController.php:18
 * @route '/api/v1/blog/posts'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\BlogApiController::index
 * @see app/Http/Controllers/Api/V1/BlogApiController.php:18
 * @route '/api/v1/blog/posts'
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
* @see \App\Http\Controllers\Api\V1\BlogApiController::show
 * @see app/Http/Controllers/Api/V1/BlogApiController.php:52
 * @route '/api/v1/blog/posts/{slug}'
 */
export const show = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/api/v1/blog/posts/{slug}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\BlogApiController::show
 * @see app/Http/Controllers/Api/V1/BlogApiController.php:52
 * @route '/api/v1/blog/posts/{slug}'
 */
show.url = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { slug: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    slug: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        slug: args.slug,
                }

    return show.definition.url
            .replace('{slug}', parsedArgs.slug.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\BlogApiController::show
 * @see app/Http/Controllers/Api/V1/BlogApiController.php:52
 * @route '/api/v1/blog/posts/{slug}'
 */
show.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\BlogApiController::show
 * @see app/Http/Controllers/Api/V1/BlogApiController.php:52
 * @route '/api/v1/blog/posts/{slug}'
 */
show.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\BlogApiController::show
 * @see app/Http/Controllers/Api/V1/BlogApiController.php:52
 * @route '/api/v1/blog/posts/{slug}'
 */
    const showForm = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\BlogApiController::show
 * @see app/Http/Controllers/Api/V1/BlogApiController.php:52
 * @route '/api/v1/blog/posts/{slug}'
 */
        showForm.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\BlogApiController::show
 * @see app/Http/Controllers/Api/V1/BlogApiController.php:52
 * @route '/api/v1/blog/posts/{slug}'
 */
        showForm.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see \App\Http\Controllers\Api\V1\BlogApiController::categories
 * @see app/Http/Controllers/Api/V1/BlogApiController.php:69
 * @route '/api/v1/blog/categories'
 */
export const categories = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: categories.url(options),
    method: 'get',
})

categories.definition = {
    methods: ["get","head"],
    url: '/api/v1/blog/categories',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\BlogApiController::categories
 * @see app/Http/Controllers/Api/V1/BlogApiController.php:69
 * @route '/api/v1/blog/categories'
 */
categories.url = (options?: RouteQueryOptions) => {
    return categories.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\BlogApiController::categories
 * @see app/Http/Controllers/Api/V1/BlogApiController.php:69
 * @route '/api/v1/blog/categories'
 */
categories.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: categories.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\BlogApiController::categories
 * @see app/Http/Controllers/Api/V1/BlogApiController.php:69
 * @route '/api/v1/blog/categories'
 */
categories.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: categories.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\BlogApiController::categories
 * @see app/Http/Controllers/Api/V1/BlogApiController.php:69
 * @route '/api/v1/blog/categories'
 */
    const categoriesForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: categories.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\BlogApiController::categories
 * @see app/Http/Controllers/Api/V1/BlogApiController.php:69
 * @route '/api/v1/blog/categories'
 */
        categoriesForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: categories.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\BlogApiController::categories
 * @see app/Http/Controllers/Api/V1/BlogApiController.php:69
 * @route '/api/v1/blog/categories'
 */
        categoriesForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: categories.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    categories.form = categoriesForm
const BlogApiController = { index, show, categories }

export default BlogApiController