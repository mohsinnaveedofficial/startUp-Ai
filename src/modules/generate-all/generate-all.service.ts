import { Injectable } from '@nestjs/common';
import { ValidationService } from '../validation/validation.service';
import { BusinessPlanService } from '../business-plan/business-plan.service';
import { BrandService } from '../brand/brand.service';
import { FinancialService } from '../financial/financial.service';
import { MarketingPlanService } from '../marketing-plan/marketing-plan.service';
import { LaunchPlanService } from '../launch-plan/launch-plan.service';
import { GrowthPlanService } from '../growth-plan/growth-plan.service';
import { GenerationJobService } from '../generation-job/generation-job.service';
import { GenerateAllGateway } from './generate-all.gateway';

@Injectable()
export class GenerateAllService {
  constructor(
    private ideaValidation: ValidationService,
    private businessPlan: BusinessPlanService,
    private brand: BrandService,
    private financials: FinancialService,
    private marketing: MarketingPlanService,
    private launchPlan: LaunchPlanService,
    private growthPlan: GrowthPlanService,
    private jobs: GenerationJobService,
    private events: GenerateAllGateway,
  ) {}

  async run(startupId: string, userId: string, jobId: string) {
    try {
      await this.jobs.markRunning(jobId);
      await this.runStep(jobId, startupId, 'ideaValidation', () =>
        this.ideaValidation.generate(startupId, userId),
      );

      await this.runWave(jobId, startupId, {
        businessPlan: () => this.businessPlan.generate(startupId, userId),
        brand: () => this.brand.generate(startupId, userId),
      });

      await this.runStep(jobId, startupId, 'financials', () =>
        this.financials.generate(startupId, userId),
      );

      await this.runWave(jobId, startupId, {
        marketing: () => this.marketing.generate(startupId, userId),
        launchPlan: () => this.launchPlan.generate(startupId, userId),
        growthPlan: () => this.growthPlan.generate(startupId, userId),
      });

      const finalJob = await this.jobs.markDone(jobId);
      this.events.emitJobDone(startupId, finalJob);
    } catch (error) {
      await this.jobs.markFailed(jobId, error.message);
      this.events.emitJobFailed(startupId, error.message);
    }
  }

  private async runStep(
    jobId: string,
    startupId: string,
    name: string,
    fn: () => Promise<any>,
  ) {
    try {
      await fn();
      await this.jobs.markModuleComplete(jobId, name);
      this.events.emitModuleUpdate(startupId, {
        module: name,
        status: 'completed',
      });
    } catch (error) {
      await this.jobs.markModuleFailed(jobId, name);
      this.events.emitModuleUpdate(startupId, {
        module: name,
        status: 'failed',
      });
      throw error;
    }
  }

  private async runWave(
    jobId: string,
    startUpId: string,
    task: Record<string, () => Promise<any>>,
  ) {
    const entries = Object.entries(task);
    const settled = await Promise.allSettled(entries.map(([, fn]) => fn()));
    await Promise.all(
      settled.map(async (result, i) => {
        const [name] = entries[i];
        if (result.status === 'fulfilled') {
          await this.jobs.markModuleComplete(jobId, name);
          this.events.emitModuleUpdate(startUpId, {
            module: name,
            status: 'completed',
          });
        } else {
          await this.jobs.markModuleFailed(jobId, name);
          this.events.emitModuleUpdate(startUpId, {
            module: name,
            status: 'failed',
          });
        }
      }),
    );
  }
}
