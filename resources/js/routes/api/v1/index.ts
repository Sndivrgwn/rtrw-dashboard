import integrations from './integrations'
import cron from './cron'
const v1 = {
    integrations: Object.assign(integrations, integrations),
cron: Object.assign(cron, cron),
}

export default v1