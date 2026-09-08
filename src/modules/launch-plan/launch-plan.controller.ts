import { Controller, Get, Post, Patch, Param, Req } from '@nestjs/common';
import { LaunchPlanService } from './launch-plan.service';

@Controller('startups/:startupId/launch-plan')
export class LaunchPlanController {
  constructor(private readonly launchPlanService: LaunchPlanService) {}

  @Post('generate')
  create(@Param('startupId') startupId: string, @Req() req) {
    return this.launchPlanService.generate(startupId, req.user.id);
  }

  @Get()
  get(@Param('startupId') startupId: string, @Req() req) {
    return this.launchPlanService.findByStartup(startupId, req.user.id);
  }

  @Patch('checklist/:itemId/toggle')
  toggle(
    @Param('startupId') startupId: string,
    @Param('itemId') itemId: string,
    @Req() req,
  ) {
    return this.launchPlanService.toggleChecklistItem(
      startupId,
      req.user.id,
      itemId,
    );
  }
}
