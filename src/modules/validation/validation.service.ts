import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Validation } from './entities/validation.entity';
import { Repository } from 'typeorm';
import { StartupService } from '../startup/startup.service';
import { buildIdeaValidationPrompt } from './prompts/validation.prompt';
import { AiService } from '../ai/ai.service';
import { Persona } from '../persona/entities/persona.entity';
import { Competitor } from '../competitor/entities/competitor.entity';
import { validationReportSchema } from './schema/validation.schema';
import { CompletionProgressService } from '../completion-progress/completion-progress.service';
import { StartupPlanSection } from '../completion-progress/enums/StartupPlanSection.enum';

interface ValidationReportShape {
  score: number;
  grade: string;
  verdictLabel: string;
  marketSize: string;
  growthRate: number;
  targetCustomers: string;
  personas: Omit<Persona, 'id' | 'reportId' | 'report'>[];
  competitors: Omit<Competitor, 'id' | 'reportId' | 'report'>[];
}

@Injectable()
export class ValidationService {
  constructor(
    @InjectRepository(Validation)
    private readonly validationRepo: Repository<Validation>,
    @Inject(forwardRef(() => StartupService))
    private readonly startUpservice: StartupService,
    private readonly aiService: AiService,
    private readonly progressService: CompletionProgressService,
  ) {}

  async generate(startUpId: string, userId: string): Promise<Validation> {
    const startUp = await this.startUpservice.findOne(startUpId, userId);
    if (!startUp) {
      throw new NotFoundException('StartUp is not found');
    }
    const { systemPrompt, userPrompt } = buildIdeaValidationPrompt(startUp);

    const result =
      await this.aiService.generateStructure<ValidationReportShape>({
        systemPrompt,
        userPrompt,
        schema: validationReportSchema,
      });

    await this.validationRepo.delete({ startupId: startUp.id });
    const saveValidation = this.validationRepo.create({
      startupId: startUpId,
      score: result.score,
      grade: result.grade,
      verdictLabel: result.verdictLabel,
      marketSize: result.marketSize,
      growthRate: result.growthRate,
      targetCustomers: result.targetCustomers,
      personas: result.personas,
      competitors: result.competitors,
    });

    await this.validationRepo.save(saveValidation);
    await this.progressService.update(
      startUpId,
      StartupPlanSection.IDEA_VALIDATION,
      100,
    );
    return saveValidation;
  }

  async findByStartup(startUpId: string, userId: string): Promise<Validation> {
    const startup = await this.startUpservice.findOne(startUpId, userId);
    if (!startup) {
      throw new NotFoundException('Startup not found');
    }
    const report = await this.validationRepo.findOne({
      where: { startupId: startUpId },
      relations: { personas: true, competitors: true },
    });

    if (!report) {
      throw new NotFoundException(
        'No validation report yet — generate one first',
      );
    }

    return report;
  }
}
