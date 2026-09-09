import { forwardRef, Module } from '@nestjs/common';
import { GenerateAllService } from './generate-all.service';
import { GenerateAllGateway } from './generate-all.gateway';
import { ValidationModule } from '../validation/validation.module';
import { BusinessPlanModule } from '../business-plan/business-plan.module';
import { FinancialModule } from '../financial/financial.module';
import { BrandModule } from '../brand/brand.module';
import { MarketingPlanModule } from '../marketing-plan/marketing-plan.module';
import { LaunchPlanModule } from '../launch-plan/launch-plan.module';
import { GenerationJobModule } from '../generation-job/generation-job.module';
import { GrowthPlanModule } from '../growth-plan/growth-plan.module';

@Module({
  imports: [
    ValidationModule,
    BusinessPlanModule,
    FinancialModule,
    BrandModule,
    MarketingPlanModule,
    LaunchPlanModule,
    GrowthPlanModule,
    GenerationJobModule,
  ],
  providers: [GenerateAllGateway, GenerateAllService],
  exports: [GenerateAllService],
})
export class GenerateAllModule {}
