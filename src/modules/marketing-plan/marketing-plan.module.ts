import { Module } from '@nestjs/common';
import { MarketingPlanService } from './marketing-plan.service';
import { MarketingPlanController } from './marketing-plan.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MarketingPlan } from './entities/marketing-plan.entity';

@Module({
  imports: [TypeOrmModule.forFeature([MarketingPlan])],
  controllers: [MarketingPlanController],
  providers: [MarketingPlanService],
})
export class MarketingPlanModule {}
