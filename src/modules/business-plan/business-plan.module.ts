import { Module } from '@nestjs/common';
import { BusinessPlanService } from './business-plan.service';
import { BusinessPlanController } from './business-plan.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BusinessPlan } from './entities/business-plan.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BusinessPlan])],
  controllers: [BusinessPlanController],
  providers: [BusinessPlanService],
})
export class BusinessPlanModule {}
