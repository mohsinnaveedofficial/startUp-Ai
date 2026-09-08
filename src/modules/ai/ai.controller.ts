import { Controller, Get } from '@nestjs/common';
import { AiService } from './ai.service';
import { validationReportSchema } from '../validation/schema/validation.schema';
import { SchemaType } from '@google/generative-ai';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}
  @Get()
  async test() {
    return this.aiService.generateStructure({
      systemPrompt: 'you output a short JSON object',
      userPrompt: 'Give me a startup name and a one tag-line',
      schema: {
        type: SchemaType.OBJECT,
        properties: {
          name: { type: SchemaType.STRING },
          tagline: { type: SchemaType.STRING },
        },
        required: ['name', 'tagline'],
      },
    });
  }
}
