import { Module } from '@nestjs/common';
import { GrowthPlanService } from './growth-plan.service';
import { GrowthPlanController } from './growth-plan.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GrowthPlan } from './entities/growth-plan.entity';

@Module({
  imports: [TypeOrmModule.forFeature([GrowthPlan])],
  controllers: [GrowthPlanController],
  providers: [GrowthPlanService],
})
export class GrowthPlanModule {}
