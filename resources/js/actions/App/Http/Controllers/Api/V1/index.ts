import BlogApiController from './BlogApiController'
import CarouselIntegrationController from './CarouselIntegrationController'
import BlogIntegrationController from './BlogIntegrationController'
const V1 = {
    BlogApiController: Object.assign(BlogApiController, BlogApiController),
CarouselIntegrationController: Object.assign(CarouselIntegrationController, CarouselIntegrationController),
BlogIntegrationController: Object.assign(BlogIntegrationController, BlogIntegrationController),
}

export default V1