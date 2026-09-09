import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CompletionProgress } from './entities/completion-progress.entity';
import { Repository } from 'typeorm';
import { StartupPlanSection } from './enums/StartupPlanSection.enum';

@Injectable()
export class CompletionProgressService {
  constructor(
    @InjectRepository(CompletionProgress)
    private readonly progressRepo: Repository<CompletionProgress>,
  ) {}

  async create(startUpId: string) {
    const newProgress = this.progressRepo.create({ startupId: startUpId });
    return await this.progressRepo.save(newProgress);
  }

  async update(
    startUpId: string,
    section: StartupPlanSection,
    progress: number,
  ) {
    await this.progressRepo.update(
      { startupId: startUpId },
      { [section]: progress },
    );
  }
}
