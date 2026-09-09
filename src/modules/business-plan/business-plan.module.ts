import { forwardRef, Module } from '@nestjs/common';
import { BusinessPlanService } from './business-plan.service';
import { BusinessPlanController } from './business-plan.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BusinessPlan } from './entities/business-plan.entity';
import { AiModule } from '../ai/ai.module';
import { ValidationModule } from '../validation/validation.module';
import { StartupModule } from '../startup/startup.module';
import { CompletionProgressModule } from '../completion-progress/completion-progress.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([BusinessPlan]),
    AiModule,
    ValidationModule,
    forwardRef(() => StartupModule),
    CompletionProgressModule,
  ],
  controllers: [BusinessPlanController],
  providers: [BusinessPlanService],
  exports: [BusinessPlanService],
})
export class BusinessPlanModule {}
