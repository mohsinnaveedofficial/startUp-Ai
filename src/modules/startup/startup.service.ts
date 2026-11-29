import {
  forwardRef,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateStartupDto } from './dto/create-startup.dto';
import { UpdateStartupDto } from './dto/update-startup.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Startup } from './entities/startup.entity';
import { Repository } from 'typeorm';
import { UserService } from '../user/user.service';
import { CompletionProgressService } from '../completion-progress/completion-progress.service';
import { GenerationJobService } from '../generation-job/generation-job.service';
import { GenerateAllService } from '../generate-all/generate-all.service';
import { PlanType } from '../user/enums/plan.enum';
import { ForbiddenException } from '@nestjs/common';

@Injectable()
export class StartupService {
  constructor(
    @InjectRepository(Startup)
    private readonly startUprepo: Repository<Startup>,
    private readonly userService: UserService,
    private readonly progressService: CompletionProgressService,
    private readonly jobs: GenerationJobService,
    @Inject(forwardRef(() => GenerateAllService))
    private readonly generateAll: GenerateAllService,
  ) {}
  async create(userId: string, createStartupDto: CreateStartupDto) {
    const user = await this.userService.findOne(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const projectLimit = user.plan === PlanType.FREE ? 1 : [PlanType.PLUS, PlanType.STARTER].includes(user.plan) ? 5 : 20;
    const projectCount = await this.startUprepo.count({ where: { user: { id: user.id } } });
    if (projectCount >= projectLimit) {
      throw new ForbiddenException(`Your ${user.plan} plan allows up to ${projectLimit} projects. Upgrade your plan to create more.`);
    }
    const startUp = this.startUprepo.create({
      ...createStartupDto,
      user: { id: user.id },
    });
    const saved = await this.startUprepo.save(startUp);
    await this.progressService.create(startUp.id);
    return saved;
  }

  async generate(startUpId: string, userId: string) {
    await this.findOne(startUpId, userId);
    const job = await this.jobs.create(startUpId);
    void this.generateAll.run(startUpId, userId, job.id);
    return job;
  }

  async findAll(userId: string) {
    return await this.startUprepo.find({ where: { user: { id: userId } } });
  }

  async findOne(id: string, userId: string) {
    const startup = await this.startUprepo.findOne({
      where: { id, user: { id: userId } },
    });
    if (!startup) {
      throw new NotFoundException('Startup not found');
    }
    return startup;
  }

  async findOneDetails(id: string, userId: string) {
    const startup = await this.startUprepo.findOne({
      where: { id, user: { id: userId } },
      relations: {
        brand: true,
        businessPlan: true,
        financials: true,
        growthPlan: true,
        launchPlan: true,
        marketingPlan: true,
        validationReport: true,
        progress: true,
      },
    });
    if (!startup) {
      throw new NotFoundException('Startup not found');
    }
    return startup;
  }

  async update(id: string, updateStartupDto: UpdateStartupDto, userId: string) {
    const startup = await this.findOne(id, userId);
    Object.assign(startup, updateStartupDto);
    try {
      const updatedStartup = await this.startUprepo.save(startup);
      return updatedStartup;
    } catch (error) {
      throw new InternalServerErrorException('Startup not updated');
    }
  }

  async remove(id: string, userId: string) {
    const startUp = await this.findOne(id, userId);
    const deleted = await this.startUprepo.delete(startUp.id);
    if (deleted.affected == 0) {
      throw new InternalServerErrorException('StartUp not deleted');
    }
  }
}
