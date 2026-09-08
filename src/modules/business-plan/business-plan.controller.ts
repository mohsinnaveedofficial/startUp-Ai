import { Controller, Get, Post, Param, Req } from '@nestjs/common';
import { BusinessPlanService } from './business-plan.service';

@Controller('startups/:startupId/business-plan')
export class BusinessPlanController {
  constructor(private readonly businessPlanService: BusinessPlanService) {}

  @Post('generate')
  create(@Param('startupId') id: string, @Req() req) {
    return this.businessPlanService.generate(id, req.user.id);
  }

  @Get('startupId')
  findOne(@Param('startupId') id: string, @Req() req) {
    return this.businessPlanService.findByStartup(id, req.user.id);
  }
}
