import { Injectable } from '@nestjs/common';
import { CreateLaunchPlanDto } from './dto/create-launch-plan.dto';
import { UpdateLaunchPlanDto } from './dto/update-launch-plan.dto';

@Injectable()
export class LaunchPlanService {
  create(createLaunchPlanDto: CreateLaunchPlanDto) {
    return 'This action adds a new launchPlan';
  }

  findAll() {
    return `This action returns all launchPlan`;
  }

  findOne(id: number) {
    return `This action returns a #${id} launchPlan`;
  }

  update(id: number, updateLaunchPlanDto: UpdateLaunchPlanDto) {
    return `This action updates a #${id} launchPlan`;
  }

  remove(id: number) {
    return `This action removes a #${id} launchPlan`;
  }
}
