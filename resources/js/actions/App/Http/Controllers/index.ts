import Api from './Api'
import DashboardController from './DashboardController'
import IgPostController from './IgPostController'
import IgPostMediaController from './IgPostMediaController'
import ProjectController from './ProjectController'
import TaskController from './TaskController'
import TeamController from './TeamController'
import StudioSettingController from './StudioSettingController'
import Settings from './Settings'
const Controllers = {
    Api: Object.assign(Api, Api),
DashboardController: Object.assign(DashboardController, DashboardController),
IgPostController: Object.assign(IgPostController, IgPostController),
IgPostMediaController: Object.assign(IgPostMediaController, IgPostMediaController),
ProjectController: Object.assign(ProjectController, ProjectController),
TaskController: Object.assign(TaskController, TaskController),
TeamController: Object.assign(TeamController, TeamController),
StudioSettingController: Object.assign(StudioSettingController, StudioSettingController),
Settings: Object.assign(Settings, Settings),
}

export default Controllers