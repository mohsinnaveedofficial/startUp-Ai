import { Controller, Get, Post, Param, Req } from '@nestjs/common';
import { MarketingPlanService } from './marketing-plan.service';

@Controller('startups/:startupId/marketing')
export class MarketingPlanController {
  constructor(private readonly marketingPlanService: MarketingPlanService) {}

  @Post('generate')
  create(@Param('startupId') id: string, @Req() req) {
    return this.marketingPlanService.generate(id, req.user.id);
  }

  @Get()
  findOne(@Param('startupId') id: string, @Req() req) {
    return this.marketingPlanService.findByStartup(id, req.user.id);
  }
}
