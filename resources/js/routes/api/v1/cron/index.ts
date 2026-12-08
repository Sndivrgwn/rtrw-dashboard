import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
 * @see routes/api.php:20
 * @route '/api/v1/cron/ig-reminders'
 */
export const igReminders = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: igReminders.url(options),
    method: 'get',
})

igReminders.definition = {
    methods: ["get","head"],
    url: '/api/v1/cron/ig-reminders',
} satisfies RouteDefinition<["get","head"]>

/**
 * @see routes/api.php:20
 * @route '/api/v1/cron/ig-reminders'
 */
igReminders.url = (options?: RouteQueryOptions) => {
    return igReminders.definition.url + queryParams(options)
}

/**
 * @see routes/api.php:20
 * @route '/api/v1/cron/ig-reminders'
 */
igReminders.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: igReminders.url(options),
    method: 'get',
})
/**
 * @see routes/api.php:20
 * @route '/api/v1/cron/ig-reminders'
 */
igReminders.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: igReminders.url(options),
    method: 'head',
})

    /**
 * @see routes/api.php:20
 * @route '/api/v1/cron/ig-reminders'
 */
    const igRemindersForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: igReminders.url(options),
        method: 'get',
    })

            /**
 * @see routes/api.php:20
 * @route '/api/v1/cron/ig-reminders'
 */
        igRemindersForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: igReminders.url(options),
            method: 'get',
        })
            /**
 * @see routes/api.php:20
 * @route '/api/v1/cron/ig-reminders'
 */
        igRemindersForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: igReminders.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    igReminders.form = igRemindersForm
const cron = {
    igReminders: Object.assign(igReminders, igReminders),
}

export default cron