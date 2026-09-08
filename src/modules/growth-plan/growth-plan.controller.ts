import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
} from '@nestjs/common';
import { GrowthPlanService } from './growth-plan.service';

@Controller('startups/:startupId/growth-plan')
export class GrowthPlanController {
  constructor(private readonly growthPlanService: GrowthPlanService) {}

  @Post('generate')
  create(@Param('startupId') id: string, @Req() req) {
    return this.growthPlanService.generate(id, req.user.id);
  }

  @Get()
  findOne(@Param('startupId') id: string, @Req() req) {
    return this.growthPlanService.findByStartup(id, req.user.id);
  }
}
