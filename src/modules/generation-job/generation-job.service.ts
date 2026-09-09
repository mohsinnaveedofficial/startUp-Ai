import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GenerationJob, JobStatus } from './entities/generation-job.entity';

@Injectable()
export class GenerationJobService {
  constructor(
    @InjectRepository(GenerationJob)
    private readonly jobRepo: Repository<GenerationJob>,
  ) {}

  async create(startUpId: string) {
    return this.jobRepo.save({
      startupId: startUpId,
      status: JobStatus.PENDING,
    });
  }

  async markRunning(jobId: string) {
    await this.jobRepo.update(jobId, { status: JobStatus.RUNNING });
  }

  async markModuleComplete(jobId: string, moduleName: string) {
    const job = await this.jobRepo.findOneByOrFail({ id: jobId });
    job.completedModules = [...job.completedModules, moduleName];
    await this.jobRepo.save(job);
  }

  async markModuleFailed(jobId: string, moduleName: string) {
    const job = await this.jobRepo.findOneByOrFail({ id: jobId });
    job.failedModules = [...job.failedModules, moduleName];
    await this.jobRepo.save(job);
  }

  async markDone(jobId: string) {
    await this.jobRepo.update(jobId, { status: JobStatus.DONE });
  }

  async markFailed(jobId: string, errorMessage: string) {
    await this.jobRepo.update(jobId, {
      status: JobStatus.FAILED,
      errorMessage,
    });
  }

  async getLatestForStartup(startupId: string): Promise<GenerationJob> {
    const job = await this.jobRepo.findOne({
      where: { startupId },
      order: { createdAt: 'DESC' },
    });
    if (!job)
      throw new NotFoundException('No generation job found for this startup');
    return job;
  }
}
