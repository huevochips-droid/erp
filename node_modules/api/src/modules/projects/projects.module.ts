import { Module } from '@nestjs/common';
import { ProjectsController } from './infrastructure/controllers/projects.controller';
import { ProjectCommand } from './application/commands/project.command';
import { GetProjectsQuery } from './application/queries/get-projects.query';
import { GetProjectCostsQuery } from './application/queries/get-project-costs.query';

@Module({
  controllers: [ProjectsController],
  providers: [ProjectCommand, GetProjectsQuery, GetProjectCostsQuery],
  exports: [],
})
export class ProjectsModule {}
