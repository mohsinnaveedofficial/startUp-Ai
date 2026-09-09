import { GoogleGenerativeAI } from '@google/generative-ai';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface GenerateStructuredParams {
  systemPrompt: string;
  userPrompt: string;
  schema: any;
  model?: string;
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private client: GoogleGenerativeAI;

  constructor(private config: ConfigService) {
    this.client = new GoogleGenerativeAI(
      this.config.get('GEMINI_API_KEY') as string,
    );
  }

  async generateStructure<T>(param: GenerateStructuredParams) {
    const model = this.client.getGenerativeModel({
      model:
        param.model ??
        this.config.get('GEMINI_MODEL') ??
        'gemini-3.5-flash-lite',
      systemInstruction: param.systemPrompt,

      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: param.schema,
        temperature: 0.7,
      },
    });

    try {
      const result = await model.generateContent(param.userPrompt);
      const text = result.response.text();
      return JSON.parse(text) as T;
    } catch (error) {
      this.logger.error(`Gemini generation failed: ${error.message}`);
      throw error;
    }
  }
}
