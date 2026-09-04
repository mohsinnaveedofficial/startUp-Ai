import { Injectable } from '@nestjs/common';
import { CreateMarketingPlanDto } from './dto/create-marketing-plan.dto';
import { UpdateMarketingPlanDto } from './dto/update-marketing-plan.dto';

@Injectable()
export class MarketingPlanService {
  create(createMarketingPlanDto: CreateMarketingPlanDto) {
    return 'This action adds a new marketingPlan';
  }

  findAll() {
    return `This action returns all marketingPlan`;
  }

  findOne(id: number) {
    return `This action returns a #${id} marketingPlan`;
  }

  update(id: number, updateMarketingPlanDto: UpdateMarketingPlanDto) {
    return `This action updates a #${id} marketingPlan`;
  }

  remove(id: number) {
    return `This action removes a #${id} marketingPlan`;
  }
}
