import blog from './blog'
import integrations from './integrations'
import cron from './cron'
const v1 = {
    blog: Object.assign(blog, blog),
integrations: Object.assign(integrations, integrations),
cron: Object.assign(cron, cron),
}

export default v1