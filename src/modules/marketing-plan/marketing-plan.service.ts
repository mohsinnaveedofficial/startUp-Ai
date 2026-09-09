import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MarketingPlan } from './entities/marketing-plan.entity';
import { AiService } from '../ai/ai.service';
import { StartupService } from '../startup/startup.service';
import { BusinessPlanService } from '../business-plan/business-plan.service';
import { buildMarketingPrompt } from './prompts/marketing-plan.prompt';
import { marketingSchema } from './schema/marketing-plan.schema';
import { CompletionProgressService } from '../completion-progress/completion-progress.service';
import { StartupPlanSection } from '../completion-progress/enums/StartupPlanSection.enum';

@Injectable()
export class MarketingPlanService {
  constructor(
    @InjectRepository(MarketingPlan)
    private readonly marketingRepo: Repository<MarketingPlan>,
    private readonly aiService: AiService,
    @Inject(forwardRef(() => StartupService))
    private readonly startup: StartupService,
    private readonly businessPlan: BusinessPlanService,
    private readonly progressService: CompletionProgressService,
  ) {}

  async generate(startUpId: string, userId: string): Promise<MarketingPlan> {
    const startUp = await this.startup.findOne(startUpId, userId);
    const businessPlan = await this.businessPlan.findByStartup(
      startUpId,
      userId,
    );

    const { systemPrompt, userPrompt } = buildMarketingPrompt(
      startUp,
      businessPlan,
    );
    const result = await this.aiService.generateStructure<{
      channels: MarketingPlan['channels'];
      calendar: MarketingPlan['calendar'];
    }>({ schema: marketingSchema, userPrompt, systemPrompt });
    const monthlyBudget = result.channels.map((c) => ({
      channel: c.name,
      amount: c.budget,
    }));
    const totalBudget = result.channels.reduce((sum, c) => sum + c.budget, 0);

    await this.marketingRepo.delete({ startupId: startUp.id });
    const plan = this.marketingRepo.create({
      startupId: startUpId,
      channels: result.channels,
      calendar: result.calendar,
      monthlyBudget,
      totalBudget,
    });

    await this.marketingRepo.save(plan);
    await this.progressService.update(
      startUpId,
      StartupPlanSection.MARKETING_STRATEGY,
      100,
    );

    return plan;
  }

  async findByStartup(
    startupId: string,
    userId: string,
  ): Promise<MarketingPlan> {
    await this.startup.findOne(startupId, userId);
    const plan = await this.marketingRepo.findOneBy({ startupId });
    if (!plan)
      throw new NotFoundException('No marketing plan yet — generate first');
    return plan;
  }
}
