import { Injectable } from '@nestjs/common';
import { CreateGrowthPlanDto } from './dto/create-growth-plan.dto';
import { UpdateGrowthPlanDto } from './dto/update-growth-plan.dto';

@Injectable()
export class GrowthPlanService {
  create(createGrowthPlanDto: CreateGrowthPlanDto) {
    return 'This action adds a new growthPlan';
  }

  findAll() {
    return `This action returns all growthPlan`;
  }

  findOne(id: number) {
    return `This action returns a #${id} growthPlan`;
  }

  update(id: number, updateGrowthPlanDto: UpdateGrowthPlanDto) {
    return `This action updates a #${id} growthPlan`;
  }

  remove(id: number) {
    return `This action removes a #${id} growthPlan`;
  }
}
