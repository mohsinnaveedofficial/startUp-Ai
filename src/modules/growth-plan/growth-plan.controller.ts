import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { GrowthPlanService } from './growth-plan.service';
import { CreateGrowthPlanDto } from './dto/create-growth-plan.dto';
import { UpdateGrowthPlanDto } from './dto/update-growth-plan.dto';

@Controller('growth-plan')
export class GrowthPlanController {
  constructor(private readonly growthPlanService: GrowthPlanService) {}

  @Post()
  create(@Body() createGrowthPlanDto: CreateGrowthPlanDto) {
    return this.growthPlanService.create(createGrowthPlanDto);
  }

  @Get()
  findAll() {
    return this.growthPlanService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.growthPlanService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateGrowthPlanDto: UpdateGrowthPlanDto) {
    return this.growthPlanService.update(+id, updateGrowthPlanDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.growthPlanService.remove(+id);
  }
}
