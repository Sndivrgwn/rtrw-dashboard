import webhooks from './webhooks'
import integration from './integration'
import branding from './branding'
const settings = {
    webhooks: Object.assign(webhooks, webhooks),
integration: Object.assign(integration, integration),
branding: Object.assign(branding, branding),
}

export default settings