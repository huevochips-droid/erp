"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProjectsModule = void 0;
const common_1 = require("@nestjs/common");
const projects_controller_1 = require("./infrastructure/controllers/projects.controller");
const project_command_1 = require("./application/commands/project.command");
const get_projects_query_1 = require("./application/queries/get-projects.query");
const get_project_costs_query_1 = require("./application/queries/get-project-costs.query");
let ProjectsModule = class ProjectsModule {
};
exports.ProjectsModule = ProjectsModule;
exports.ProjectsModule = ProjectsModule = __decorate([
    (0, common_1.Module)({
        controllers: [projects_controller_1.ProjectsController],
        providers: [project_command_1.ProjectCommand, get_projects_query_1.GetProjectsQuery, get_project_costs_query_1.GetProjectCostsQuery],
        exports: [],
    })
], ProjectsModule);
//# sourceMappingURL=projects.module.js.map