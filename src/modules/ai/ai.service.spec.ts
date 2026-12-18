import type { ConfigService } from '@nestjs/config';
import { AiService } from './ai.service';

const mockGenerateContent = jest.fn();
const mockGetGenerativeModel = jest.fn(() => ({
  generateContent: mockGenerateContent,
}));

jest.mock('@google/generative-ai', () => ({
  GoogleGenerativeAI: jest.fn().mockImplementation(() => ({
    getGenerativeModel: mockGetGenerativeModel,
  })),
}));

jest.mock('@nestjs/config', () => ({
  ConfigService: class {},
}));

describe('AiService', () => {
  const createService = () => {
    const config = {
      get: jest.fn((key: string) => {
        const values: Record<string, string> = {
          GEMINI_API_KEY: 'test-key',
          GEMINI_MODEL: 'test-model',
          GEMINI_MAX_RETRIES: '2',
          GEMINI_RETRY_DELAY_MS: '0',
        };
        return values[key];
      }),
    };

    return new AiService(config as unknown as ConfigService);
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('retries transient Gemini 503 failures', async () => {
    mockGenerateContent
      .mockRejectedValueOnce(
        new Error('[GoogleGenerativeAI Error]: 503 Service Unavailable'),
      )
      .mockResolvedValueOnce({
        response: { text: () => '{"ok":true}' },
      });

    const service = createService();

    await expect(
      service.generateStructure({
        systemPrompt: 'system',
        userPrompt: 'user',
        schema: {},
      }),
    ).resolves.toEqual({ ok: true });
    expect(mockGenerateContent).toHaveBeenCalledTimes(2);
  });

  it('does not retry permanent Gemini failures', async () => {
    mockGenerateContent.mockRejectedValueOnce(
      new Error('[GoogleGenerativeAI Error]: 400 Bad Request'),
    );

    const service = createService();

    await expect(
      service.generateStructure({
        systemPrompt: 'system',
        userPrompt: 'user',
        schema: {},
      }),
    ).rejects.toThrow('400 Bad Request');
    expect(mockGenerateContent).toHaveBeenCalledTimes(1);
  });
});
