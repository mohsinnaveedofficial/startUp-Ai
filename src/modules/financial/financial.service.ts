import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Financial } from './entities/financial.entity';
import { Repository } from 'typeorm';
import { StartupService } from '../startup/startup.service';
import { ValidationService } from '../validation/validation.service';
import { BusinessPlanService } from '../business-plan/business-plan.service';
import { AiService } from '../ai/ai.service';
import { buildFinancialsPrompt } from './prompts/financial.prompt';
import { financialsSchema } from './schema/financial.schema';
import { CompletionProgressService } from '../completion-progress/completion-progress.service';
import { StartupPlanSection } from '../completion-progress/enums/StartupPlanSection.enum';

@Injectable()
export class FinancialService {
  constructor(
    @InjectRepository(Financial) private financialRepo: Repository<Financial>,
    @Inject(forwardRef(() => StartupService))
    private readonly startupService: StartupService,
    private readonly validation: ValidationService,
    private readonly businees: BusinessPlanService,
    private readonly aiService: AiService,
    private readonly progressService: CompletionProgressService,
  ) {}

  async generate(startUpId: string, userId: string) {
    const startup = await this.startupService.findOne(startUpId, userId);

    const busineesplan = await this.businees.findByStartup(startUpId, userId);

    const validation = await this.validation.findByStartup(startUpId, userId);

    const { systemPrompt, userPrompt } = buildFinancialsPrompt(
      startup,
      busineesplan,
      validation,
    );
    const result = await this.aiService.generateStructure<
      Omit<
        Financial,
        'id' | 'startupId' | 'startup' | 'initialInvestment' | 'fundingItems'
      >
    >({ schema: financialsSchema, systemPrompt, userPrompt });

    const initialInvestment = busineesplan.costStructure.reduce(
      (sum, c) => sum + c.amount,
      0,
    );
    const fundingItems = busineesplan.costStructure;

    await this.financialRepo.delete({ startupId: startup.id });
    const plan = this.financialRepo.create({
      startupId: startup.id,
      ...result,
      initialInvestment,
      fundingItems,
    });
    await this.financialRepo.save(plan);
    await this.progressService.update(
      startUpId,
      StartupPlanSection.FINANCIALS_PLAN,
      100,
    );
    return plan;
  }

  async findByStartup(startupId: string, userId: string): Promise<Financial> {
    await this.startupService.findOne(startupId, userId);
    const financials = await this.financialRepo.findOneBy({ startupId });
    if (!financials)
      throw new NotFoundException('No financials yet — generate first');
    return financials;
  }
}
