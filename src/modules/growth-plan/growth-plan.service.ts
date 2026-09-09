import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GrowthPlan } from './entities/growth-plan.entity';
import { AiService } from '../ai/ai.service';
import { StartupService } from '../startup/startup.service';
import { FinancialService } from '../financial/financial.service';
import { buildGrowthPlanPrompt } from './prompt/growth-plan.prompt';
import { growthPlanSchema } from './schema/growth-plan.schema';
import { CompletionProgressService } from '../completion-progress/completion-progress.service';
import { StartupPlanSection } from '../completion-progress/enums/StartupPlanSection.enum';

@Injectable()
export class GrowthPlanService {
  constructor(
    @InjectRepository(GrowthPlan)
    private readonly planRepo: Repository<GrowthPlan>,
    private readonly aiService: AiService,
    @Inject(forwardRef(() => StartupService))
    private readonly startupService: StartupService,
    private readonly financialService: FinancialService,
    private readonly progressService: CompletionProgressService,
  ) {}

  async generate(startUpId: string, userId: string) {
    const startUp = await this.startupService.findOne(startUpId, userId);
    const financial = await this.financialService.findByStartup(
      startUpId,
      userId,
    );
    if (!financial) {
      throw new NotFoundException('Generate financials before growth plan');
    }

    const { systemPrompt, userPrompt } = buildGrowthPlanPrompt(
      startUp,
      financial,
    );
    const result = await this.aiService.generateStructure<
      Omit<GrowthPlan, 'id' | 'startupId' | 'startup'>
    >({ schema: growthPlanSchema, userPrompt, systemPrompt });

    const trajectory = result.trajectory.map((t) => {
      if (t.year == 1) return { ...t, revenue: financial.year1Revenue };
      if (t.year == 3) return { ...t, revenue: financial.year3Revenue };
      return t;
    });

    await this.planRepo.delete({ startupId: startUpId });
    const plan = this.planRepo.create({
      startupId: startUpId,
      trajectory,
      levers: result.levers,
      kpis: result.kpis,
      phases: result.phases,
      risks: result.risks,
    });

    await this.planRepo.save(plan);
    await this.progressService.update(
      startUpId,
      StartupPlanSection.GROWTH_PLAN,
      100,
    );

    return plan;
  }

  async findByStartup(startupId: string, userId: string): Promise<GrowthPlan> {
    await this.startupService.findOne(startupId, userId);
    const plan = await this.planRepo.findOneBy({ startupId });
    if (!plan) {
      throw new NotFoundException('No growth plan yet — generate first');
    }
    return plan;
  }
}
