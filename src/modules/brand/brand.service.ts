import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto } from './dto/update-brand.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Brand } from './entities/brand.entity';
import { AiService } from '../ai/ai.service';
import { StartupService } from '../startup/startup.service';
import { buildBrandPrompt } from './prompt/brand.prompt';
import { brandSchema } from './schema/brand.schema';
import { Repository } from 'typeorm';
import { CompletionProgressService } from '../completion-progress/completion-progress.service';
import { StartupPlanSection } from '../completion-progress/enums/StartupPlanSection.enum';

@Injectable()
export class BrandService {
  constructor(
    @InjectRepository(Brand) private readonly brandRepo: Repository<Brand>,
    private readonly aiService: AiService,
    private readonly startup: StartupService,
    private readonly progressService: CompletionProgressService,
  ) {}

  async generate(startUpId: string, userid: string): Promise<Brand> {
    const startup = await this.startup.findOne(startUpId, userid);
    const { systemPrompt, userPrompt } = buildBrandPrompt(startup);

    const result = await this.aiService.generateStructure<
      Omit<
        Brand,
        | 'id'
        | 'startupId'
        | 'startup'
        | 'selectedName'
        | 'logoLightUrl'
        | 'logoDarkUrl'
      >
    >({ schema: brandSchema, systemPrompt, userPrompt });

    await this.brandRepo.delete({ startupId: startup.id });
    const applicationwithPlaceHolder = result.applications.map((a) => ({
      ...a,
      imageUrl: null,
    }));

    const brandSave = this.brandRepo.create({
      startupId: startup.id,
      ...result,
      applications: applicationwithPlaceHolder,
    });

    await this.brandRepo.save(brandSave);
    await this.progressService.update(
      startUpId,
      StartupPlanSection.BRAND_DESIGN,
      100,
    );
    return brandSave;
  }

  async findByStartup(startupId: string, userId: string): Promise<Brand> {
    await this.startup.findOne(startupId, userId);
    const brand = await this.brandRepo.findOneBy({ startupId });
    if (!brand) throw new NotFoundException('No brand yet — generate first');
    return brand;
  }

  async selectName(
    startupId: string,
    userId: string,
    name: string,
  ): Promise<Brand> {
    await this.startup.findOne(startupId, userId);
    const brand = await this.brandRepo.findOneBy({ startupId });
    if (!brand) throw new NotFoundException('No brand yet — generate first');

    const isValidOption = brand.nameOptions.some((o) => o.name === name);
    if (!isValidOption)
      throw new NotFoundException('Not one of the generated name options');

    brand.selectedName = name;
    return this.brandRepo.save(brand);
  }

  create(createBrandDto: CreateBrandDto) {
    return 'This action adds a new brand';
  }

  findAll() {
    return `This action returns all brand`;
  }

  findOne(id: number) {
    return `This action returns a #${id} brand`;
  }

  update(id: number, updateBrandDto: UpdateBrandDto) {
    return `This action updates a #${id} brand`;
  }

  remove(id: number) {
    return `This action removes a #${id} brand`;
  }
}
