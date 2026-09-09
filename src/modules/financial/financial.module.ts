import { forwardRef, Module } from '@nestjs/common';
import { FinancialService } from './financial.service';
import { FinancialController } from './financial.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Financial } from './entities/financial.entity';
import { StartupModule } from '../startup/startup.module';
import { ValidationModule } from '../validation/validation.module';
import { BusinessPlanModule } from '../business-plan/business-plan.module';
import { AiModule } from '../ai/ai.module';
import { CompletionProgressModule } from '../completion-progress/completion-progress.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Financial]),
    forwardRef(() => StartupModule),
    ValidationModule,
    BusinessPlanModule,
    AiModule,
    CompletionProgressModule,
  ],
  controllers: [FinancialController],
  providers: [FinancialService],
  exports: [FinancialService],
})
export class FinancialModule {}
