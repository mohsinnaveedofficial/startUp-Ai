import { forwardRef, Module } from '@nestjs/common';
import { GrowthPlanService } from './growth-plan.service';
import { GrowthPlanController } from './growth-plan.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GrowthPlan } from './entities/growth-plan.entity';
import { AiModule } from '../ai/ai.module';
import { StartupModule } from '../startup/startup.module';
import { FinancialModule } from '../financial/financial.module';
import { CompletionProgressModule } from '../completion-progress/completion-progress.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([GrowthPlan]),
    AiModule,
    forwardRef(() => StartupModule),
    FinancialModule,
    CompletionProgressModule,
  ],
  controllers: [GrowthPlanController],
  providers: [GrowthPlanService],
  exports: [GrowthPlanService],
})
export class GrowthPlanModule {}
