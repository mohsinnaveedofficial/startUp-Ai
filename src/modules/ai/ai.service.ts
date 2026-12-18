import { GoogleGenerativeAI } from '@google/generative-ai';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const DEFAULT_MAX_RETRIES = 3;
const DEFAULT_RETRY_DELAY_MS = 1000;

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

    const maxRetries = this.getNumericConfig(
      'GEMINI_MAX_RETRIES',
      DEFAULT_MAX_RETRIES,
    );
    const retryDelayMs = this.getNumericConfig(
      'GEMINI_RETRY_DELAY_MS',
      DEFAULT_RETRY_DELAY_MS,
      true,
    );

    let attempt = 0;
    while (true) {
      try {
        const result = await model.generateContent(param.userPrompt);
        const text = result.response.text();
        return JSON.parse(text) as T;
      } catch (error) {
        const message = this.getErrorMessage(error);
        if (attempt >= maxRetries || !this.isRetryableError(error)) {
          this.logger.error(`Gemini generation failed: ${message}`);
          throw error;
        }

        const delayMs = retryDelayMs * 2 ** attempt;
        this.logger.warn(
          `Gemini generation failed (${message}); retrying in ${delayMs}ms`,
        );
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        attempt += 1;
      }
    }
  }

  private getNumericConfig(
    key: string,
    fallback: number,
    allowZero = false,
  ): number {
    const value = Number(this.config.get(key));
    if (!Number.isFinite(value) || value < (allowZero ? 0 : 1)) {
      return fallback;
    }
    return value;
  }

  private getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }

  private isRetryableError(error: unknown): boolean {
    const message = this.getErrorMessage(error).toLowerCase();
    const status =
      typeof error === 'object' && error !== null && 'status' in error
        ? (error as { status?: unknown }).status
        : undefined;

    return (
      (typeof status === 'number' &&
        [429, 500, 502, 503, 504].includes(status)) ||
      /\b(429|500|502|503|504)\b/.test(message) ||
      /fetch failed|econnreset|etimedout|socket hang up|network error/.test(
        message,
      )
    );
  }
}
