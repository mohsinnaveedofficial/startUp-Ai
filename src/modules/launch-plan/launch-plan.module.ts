import { forwardRef, Module } from '@nestjs/common';
import { LaunchPlanService } from './launch-plan.service';
import { LaunchPlanController } from './launch-plan.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LaunchPlan } from './entities/launch-plan.entity';
import { AiModule } from '../ai/ai.module';
import { StartupModule } from '../startup/startup.module';
import { CompletionProgressModule } from '../completion-progress/completion-progress.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([LaunchPlan]),
    AiModule,
    forwardRef(() => StartupModule),
    CompletionProgressModule,
  ],
  controllers: [LaunchPlanController],
  providers: [LaunchPlanService],
  exports: [LaunchPlanService],
})
export class LaunchPlanModule {}
