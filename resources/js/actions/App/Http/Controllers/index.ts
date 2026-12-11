import Api from './Api'
import BlogController from './BlogController'
import ApiDocsController from './ApiDocsController'
import DashboardController from './DashboardController'
import CalendarController from './CalendarController'
import PostController from './PostController'
import CategoryController from './CategoryController'
import IgPostController from './IgPostController'
import IgPostMediaController from './IgPostMediaController'
import ProjectController from './ProjectController'
import TaskController from './TaskController'
import TeamController from './TeamController'
import StudioSettingController from './StudioSettingController'
import Settings from './Settings'
const Controllers = {
    Api: Object.assign(Api, Api),
BlogController: Object.assign(BlogController, BlogController),
ApiDocsController: Object.assign(ApiDocsController, ApiDocsController),
DashboardController: Object.assign(DashboardController, DashboardController),
CalendarController: Object.assign(CalendarController, CalendarController),
PostController: Object.assign(PostController, PostController),
CategoryController: Object.assign(CategoryController, CategoryController),
IgPostController: Object.assign(IgPostController, IgPostController),
IgPostMediaController: Object.assign(IgPostMediaController, IgPostMediaController),
ProjectController: Object.assign(ProjectController, ProjectController),
TaskController: Object.assign(TaskController, TaskController),
TeamController: Object.assign(TeamController, TeamController),
StudioSettingController: Object.assign(StudioSettingController, StudioSettingController),
Settings: Object.assign(Settings, Settings),
}

export default Controllers