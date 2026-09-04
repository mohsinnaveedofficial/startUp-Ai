import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { MarketingPlanService } from './marketing-plan.service';
import { CreateMarketingPlanDto } from './dto/create-marketing-plan.dto';
import { UpdateMarketingPlanDto } from './dto/update-marketing-plan.dto';

@Controller('marketing-plan')
export class MarketingPlanController {
  constructor(private readonly marketingPlanService: MarketingPlanService) {}

  @Post()
  create(@Body() createMarketingPlanDto: CreateMarketingPlanDto) {
    return this.marketingPlanService.create(createMarketingPlanDto);
  }

  @Get()
  findAll() {
    return this.marketingPlanService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.marketingPlanService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateMarketingPlanDto: UpdateMarketingPlanDto) {
    return this.marketingPlanService.update(+id, updateMarketingPlanDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.marketingPlanService.remove(+id);
  }
}
