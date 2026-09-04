import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { LaunchPlanService } from './launch-plan.service';
import { CreateLaunchPlanDto } from './dto/create-launch-plan.dto';
import { UpdateLaunchPlanDto } from './dto/update-launch-plan.dto';

@Controller('launch-plan')
export class LaunchPlanController {
  constructor(private readonly launchPlanService: LaunchPlanService) {}

  @Post()
  create(@Body() createLaunchPlanDto: CreateLaunchPlanDto) {
    return this.launchPlanService.create(createLaunchPlanDto);
  }

  @Get()
  findAll() {
    return this.launchPlanService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.launchPlanService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateLaunchPlanDto: UpdateLaunchPlanDto) {
    return this.launchPlanService.update(+id, updateLaunchPlanDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.launchPlanService.remove(+id);
  }
}
