import {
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

@Injectable()
export class StartupService {
  constructor(
    @InjectRepository(Startup)
    private readonly startUprepo: Repository<Startup>,
    private readonly userService: UserService,
    private readonly progressService: CompletionProgressService,
  ) {}
  async create(userId: string, createStartupDto: CreateStartupDto) {
    const user = await this.userService.findOne(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const startUp = this.startUprepo.create({
      ...createStartupDto,
      user: { id: user.id },
    });
    await this.progressService.create(startUp.id);
    return this.startUprepo.save(startUp);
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
