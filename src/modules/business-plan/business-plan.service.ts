import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BusinessPlan } from './entities/business-plan.entity';
import { Repository } from 'typeorm';
import { AiService } from '../ai/ai.service';
import { ValidationService } from '../validation/validation.service';
import { StartupService } from '../startup/startup.service';
import { buildBusinessPlanPrompt } from './prompts/business-plan.schema';
import { businessPlanSchema } from './schema/business-plan.schema';
import { CompletionProgressService } from '../completion-progress/completion-progress.service';
import { StartupPlanSection } from '../completion-progress/enums/StartupPlanSection.enum';

@Injectable()
export class BusinessPlanService {
  constructor(
    @InjectRepository(BusinessPlan)
    private readonly businessRepo: Repository<BusinessPlan>,
    @Inject(forwardRef(() => StartupService))
    private readonly startUpService: StartupService,
    private readonly validationService: ValidationService,
    private readonly aiservice: AiService,
    private readonly progressService: CompletionProgressService,
  ) {}

  async generate(startUpId: string, userId: string): Promise<BusinessPlan> {
    const startUp = await this.startUpService.findOne(startUpId, userId);

    const validation = await this.validationService.findByStartup(
      startUp.id,
      userId,
    );

    const { systemPrompt, userPrompt } = buildBusinessPlanPrompt(
      startUp,
      validation,
    );
    const result = await this.aiservice.generateStructure<
      Omit<BusinessPlan, 'id' | 'startupId' | 'startup'>
    >({ systemPrompt, userPrompt, schema: businessPlanSchema });
    await this.businessRepo.delete({ startupId: startUp.id });
    const plan = this.businessRepo.create({
      startupId: startUpId,
      ...result,
      tam: validation.marketSize,
    });

    await this.businessRepo.save(plan);
    await this.progressService.update(
      startUpId,
      StartupPlanSection.BUSINESS_PLAN,
      100,
    );

    return plan;
  }

  async findByStartup(
    startupId: string,
    userId: string,
  ): Promise<BusinessPlan> {
    await this.startUpService.findOne(startupId, userId);

    const plan = await this.businessRepo.findOneBy({ startupId });
    if (!plan)
      throw new NotFoundException('No business plan yet — generate one first');
    return plan;
  }
}
