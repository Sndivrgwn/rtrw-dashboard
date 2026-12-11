import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\CalendarController::index
 * @see app/Http/Controllers/CalendarController.php:42
 * @route '/calendar'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/calendar',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\CalendarController::index
 * @see app/Http/Controllers/CalendarController.php:42
 * @route '/calendar'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\CalendarController::index
 * @see app/Http/Controllers/CalendarController.php:42
 * @route '/calendar'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\CalendarController::index
 * @see app/Http/Controllers/CalendarController.php:42
 * @route '/calendar'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\CalendarController::index
 * @see app/Http/Controllers/CalendarController.php:42
 * @route '/calendar'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\CalendarController::index
 * @see app/Http/Controllers/CalendarController.php:42
 * @route '/calendar'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\CalendarController::index
 * @see app/Http/Controllers/CalendarController.php:42
 * @route '/calendar'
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
* @see \App\Http\Controllers\CalendarController::store
 * @see app/Http/Controllers/CalendarController.php:310
 * @route '/calendar/events'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/calendar/events',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\CalendarController::store
 * @see app/Http/Controllers/CalendarController.php:310
 * @route '/calendar/events'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\CalendarController::store
 * @see app/Http/Controllers/CalendarController.php:310
 * @route '/calendar/events'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\CalendarController::store
 * @see app/Http/Controllers/CalendarController.php:310
 * @route '/calendar/events'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\CalendarController::store
 * @see app/Http/Controllers/CalendarController.php:310
 * @route '/calendar/events'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\CalendarController::update
 * @see app/Http/Controllers/CalendarController.php:326
 * @route '/calendar/events/{calendarEvent}'
 */
export const update = (args: { calendarEvent: number | { id: number } } | [calendarEvent: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/calendar/events/{calendarEvent}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\CalendarController::update
 * @see app/Http/Controllers/CalendarController.php:326
 * @route '/calendar/events/{calendarEvent}'
 */
update.url = (args: { calendarEvent: number | { id: number } } | [calendarEvent: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { calendarEvent: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { calendarEvent: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    calendarEvent: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        calendarEvent: typeof args.calendarEvent === 'object'
                ? args.calendarEvent.id
                : args.calendarEvent,
                }

    return update.definition.url
            .replace('{calendarEvent}', parsedArgs.calendarEvent.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\CalendarController::update
 * @see app/Http/Controllers/CalendarController.php:326
 * @route '/calendar/events/{calendarEvent}'
 */
update.put = (args: { calendarEvent: number | { id: number } } | [calendarEvent: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\CalendarController::update
 * @see app/Http/Controllers/CalendarController.php:326
 * @route '/calendar/events/{calendarEvent}'
 */
    const updateForm = (args: { calendarEvent: number | { id: number } } | [calendarEvent: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\CalendarController::update
 * @see app/Http/Controllers/CalendarController.php:326
 * @route '/calendar/events/{calendarEvent}'
 */
        updateForm.put = (args: { calendarEvent: number | { id: number } } | [calendarEvent: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\CalendarController::destroy
 * @see app/Http/Controllers/CalendarController.php:341
 * @route '/calendar/events/{calendarEvent}'
 */
export const destroy = (args: { calendarEvent: number | { id: number } } | [calendarEvent: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/calendar/events/{calendarEvent}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\CalendarController::destroy
 * @see app/Http/Controllers/CalendarController.php:341
 * @route '/calendar/events/{calendarEvent}'
 */
destroy.url = (args: { calendarEvent: number | { id: number } } | [calendarEvent: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { calendarEvent: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { calendarEvent: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    calendarEvent: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        calendarEvent: typeof args.calendarEvent === 'object'
                ? args.calendarEvent.id
                : args.calendarEvent,
                }

    return destroy.definition.url
            .replace('{calendarEvent}', parsedArgs.calendarEvent.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\CalendarController::destroy
 * @see app/Http/Controllers/CalendarController.php:341
 * @route '/calendar/events/{calendarEvent}'
 */
destroy.delete = (args: { calendarEvent: number | { id: number } } | [calendarEvent: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\CalendarController::destroy
 * @see app/Http/Controllers/CalendarController.php:341
 * @route '/calendar/events/{calendarEvent}'
 */
    const destroyForm = (args: { calendarEvent: number | { id: number } } | [calendarEvent: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\CalendarController::destroy
 * @see app/Http/Controllers/CalendarController.php:341
 * @route '/calendar/events/{calendarEvent}'
 */
        destroyForm.delete = (args: { calendarEvent: number | { id: number } } | [calendarEvent: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroy.form = destroyForm
const CalendarController = { index, store, update, destroy }

export default CalendarController