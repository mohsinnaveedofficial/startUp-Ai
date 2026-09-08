import { Module } from '@nestjs/common';
import { MarketingPlanService } from './marketing-plan.service';
import { MarketingPlanController } from './marketing-plan.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MarketingPlan } from './entities/marketing-plan.entity';
import { AiModule } from '../ai/ai.module';
import { StartupModule } from '../startup/startup.module';
import { BusinessPlanModule } from '../business-plan/business-plan.module';
import { CompletionProgressModule } from '../completion-progress/completion-progress.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([MarketingPlan]),
    AiModule,
    StartupModule,
    BusinessPlanModule,
    CompletionProgressModule,
  ],
  controllers: [MarketingPlanController],
  providers: [MarketingPlanService],
})
export class MarketingPlanModule {}
