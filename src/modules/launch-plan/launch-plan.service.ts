import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LaunchPlan } from './entities/launch-plan.entity';
import { Repository } from 'typeorm';
import { AiService } from '../ai/ai.service';
import { StartupService } from '../startup/startup.service';
import { buildLaunchPlanPrompt } from './prompt/launch-plan.prompt';
import { launchPlanSchema } from './schema/launch-plan.schema';
import { randomUUID } from 'crypto';
import { CompletionProgressService } from '../completion-progress/completion-progress.service';
import { StartupPlanSection } from '../completion-progress/enums/StartupPlanSection.enum';

@Injectable()
export class LaunchPlanService {
  constructor(
    @InjectRepository(LaunchPlan)
    private readonly LaunchRepo: Repository<LaunchPlan>,
    private readonly aiService: AiService,
    @Inject(forwardRef(() => StartupService))
    private readonly startup: StartupService,
    private readonly progressService: CompletionProgressService,
  ) {}

  async generate(startUpId: string, userId: string) {
    const startUp = await this.startup.findOne(startUpId, userId);

    const { systemPrompt, userPrompt } = buildLaunchPlanPrompt(startUp);
    const result = await this.aiService.generateStructure<
      Omit<LaunchPlan, 'id' | 'startupId' | 'startup'>
    >({ schema: launchPlanSchema, userPrompt, systemPrompt });

    await this.LaunchRepo.delete({ startupId: startUpId });
    const saved = await this.LaunchRepo.save({
      startupId: startUpId,
      recommendedDate: result.recommendedDate,
      rationale: result.rationale,
      daysUntilLaunch: result.daysUntilLaunch,
      checklist: result.checklist.map((c) => ({
        id: randomUUID(),
        task: c.task,
        category: c.category,
        completed: false,
      })),
      daySchedule: result.daySchedule,
      roadmap: result.roadmap,
    });
    await this.progressService.update(
      startUpId,
      StartupPlanSection.LAUNCH_ROADMAP,
      100,
    );

    return saved;
  }

  async findByStartup(startupId: string, userId: string): Promise<LaunchPlan> {
    await this.startup.findOne(startupId, userId);
    const plan = await this.LaunchRepo.findOne({
      where: { startupId },
    });
    if (!plan)
      throw new NotFoundException('No launch plan yet — generate first');
    const today = new Date();
    const launchDate = new Date(plan.recommendedDate);

    today.setHours(0, 0, 0, 0);
    launchDate.setHours(0, 0, 0, 0);

    plan.daysUntilLaunch = Math.ceil(
      (launchDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
    );

    return plan;
  }

  async toggleChecklistItem(
    startupId: string,
    userId: string,
    itemId: string,
  ): Promise<LaunchPlan> {
    await this.startup.findOne(startupId, userId);
    const plan = await this.findByStartup(startupId, userId);
    const item = plan.checklist.find((c) => c.id === itemId);
    if (!item) throw new NotFoundException('Checklist item not found');
    item.completed = !item.completed;
    await this.LaunchRepo.save(plan);
    return plan;
  }
}
