import {
  ForbiddenException,
  InternalServerErrorException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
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
import { UserService } from '../user/user.service';
import { PlanType } from '../user/enums/plan.enum';
import { SchemaType } from '@google/generative-ai';

const logoSchema = {
  type: SchemaType.OBJECT,
  properties: {
    lightSvg: { type: SchemaType.STRING },
    darkSvg: { type: SchemaType.STRING },
  },
  required: ['lightSvg', 'darkSvg'],
};

const allowedLogoTags = new Set([
  'g',
  'path',
  'circle',
  'rect',
  'line',
  'polyline',
  'polygon',
  'ellipse',
]);

function sanitizeLogoSvg(input: string): string {
  const source = input.match(/<svg\b[\s\S]*?<\/svg>/i)?.[0];
  if (!source || source.length > 12000) {
    throw new InternalServerErrorException(
      'The generated logo was not valid SVG',
    );
  }

  const tags = source.match(/<\/?[A-Za-z][^>]*>/g) || [];
  const content = source.replace(/<\/?[A-Za-z][^>]*>/g, '');
  if (!tags.length || content.trim()) {
    throw new InternalServerErrorException(
      'The generated logo was not valid SVG',
    );
  }

  const stack: string[] = [];
  let shapeCount = 0;
  const safeTags = tags.map((tag, index) => {
    const match = tag.match(/^<(\/)?([A-Za-z][\w-]*)\b([^>]*)>$/);
    if (!match) {
      throw new InternalServerErrorException(
        'The generated logo was not valid SVG',
      );
    }
    const [, closing, rawName, rawAttributes] = match;
    const name = rawName.toLowerCase();

    if (index === 0 && name === 'svg' && !closing) return null;
    if (index === tags.length - 1 && name === 'svg' && closing) return null;
    if (!allowedLogoTags.has(name)) {
      throw new InternalServerErrorException(
        'The generated logo contained unsupported SVG elements',
      );
    }

    if (closing) {
      if (stack.pop() !== name) {
        throw new InternalServerErrorException(
          'The generated logo was not valid SVG',
        );
      }
      return `</${name}>`;
    }

    const selfClosing = /\/\s*>$/.test(tag);
    const attributes: string[] = [];
    const attributePattern = /([A-Za-z][\w-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
    let attributeMatch;
    while ((attributeMatch = attributePattern.exec(rawAttributes))) {
      const key = attributeMatch[1].toLowerCase();
      const value = attributeMatch[2] ?? attributeMatch[3] ?? '';
      let valid = false;
      if (key === 'fill' || key === 'stroke') {
        valid = /^(#[0-9a-f]{3,8}|none|white|black|currentcolor|transparent)$/i.test(
          value,
        );
      } else if (key === 'd') {
        valid = /^[\d\s.,+\-MmLlHhVvCcSsQqTtAaZzEe]*$/.test(value);
      } else if (key === 'points') {
        valid = /^[\d\s.,+\-]*$/.test(value);
      } else if (key === 'stroke-width' || key === 'cx' || key === 'cy' ||
          key === 'r' || key === 'rx' || key === 'ry' || key === 'x' ||
          key === 'y' || key === 'width' || key === 'height') {
        valid = /^\d+(?:\.\d+)?$/.test(value);
      } else if (key === 'stroke-linecap') {
        valid = ['butt', 'round', 'square'].includes(value);
      } else if (key === 'stroke-linejoin') {
        valid = ['miter', 'round', 'bevel'].includes(value);
      }

      if (valid) attributes.push(`${key}="${value}"`);
    }

    if (['path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'ellipse'].includes(name)) {
      shapeCount += 1;
    }
    if (!selfClosing) stack.push(name);
    return `<${name}${attributes.length ? ` ${attributes.join(' ')}` : ''}${selfClosing ? ' />' : '>'}`;
  });

  if (stack.length || shapeCount === 0) {
    throw new InternalServerErrorException(
      'The generated logo was incomplete',
    );
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">${safeTags.filter(Boolean).join('')}</svg>`;
}

@Injectable()
export class BrandService {
  constructor(
    @InjectRepository(Brand) private readonly brandRepo: Repository<Brand>,
    private readonly aiService: AiService,
    @Inject(forwardRef(() => StartupService))
    private readonly startup: StartupService,
    private readonly progressService: CompletionProgressService,
    private readonly userService: UserService,
  ) {}

  async generate(startUpId: string, userid: string): Promise<Brand> {
    const startup = await this.startup.findOne(startUpId, userid);
    const { systemPrompt, userPrompt } = buildBrandPrompt(startup);
    const previousBrand = await this.brandRepo.findOneBy({
      startupId: startup.id,
    });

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
      logoLightUrl: previousBrand?.logoLightUrl,
      logoDarkUrl: previousBrand?.logoDarkUrl,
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

  async generateLogo(startupId: string, userId: string): Promise<Brand> {
    const startup = await this.startup.findOne(startupId, userId);
    const user = await this.userService.findOne(userId);
    if (!user || user.plan === PlanType.FREE) {
      throw new ForbiddenException('Logo generation requires a paid plan');
    }

    const brand = await this.brandRepo.findOneBy({ startupId });
    if (!brand) throw new NotFoundException('Generate a brand before its logo');

    const result = await this.aiService.generateStructure<{
      lightSvg: string;
      darkSvg: string;
    }>({
      schema: logoSchema,
      systemPrompt:
        'Create two polished, original, minimal vector logo icons for the same brand. Return valid SVG markup in lightSvg and darkSvg. Use only svg, g, path, circle, rect, line, polyline, polygon, and ellipse elements; do not include text, styles, scripts, filters, links, or embedded images. Use simple paths and solid brand colors. The lightSvg must contrast on a white background; the darkSvg must contrast on a near-black background.',
      userPrompt: [
        `Create a logo mark for ${brand.selectedName || startup.name}.`,
        `Startup description: ${startup.description || 'Not provided'}.`,
        `Brand palette: ${brand.colorPrimary}, ${brand.colorSecondary}, ${brand.colorAccent}.`,
        'Use transparent backgrounds and centered compositions within 256 by 256 viewBoxes. Make the dark-background version use bright, high-contrast color.',
      ].join('\n'),
    });

    brand.logoLightUrl = `data:image/svg+xml;base64,${Buffer.from(
      sanitizeLogoSvg(result.lightSvg),
    ).toString('base64')}`;
    brand.logoDarkUrl = `data:image/svg+xml;base64,${Buffer.from(
      sanitizeLogoSvg(result.darkSvg),
    ).toString('base64')}`;
    return this.brandRepo.save(brand);
  }
}
