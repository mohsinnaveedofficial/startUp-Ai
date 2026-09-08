import { Startup } from 'src/modules/startup/entities/startup.entity';

export function buildIdeaValidationPrompt(startup: Startup) {
  return {
    systemPrompt: `You are a startup market analyst. Given a startup idea, produce a realistic, grounded validation report based on plausible market research for the given industry. Do not use placeholder or generic filler text — every persona and competitor must be distinct and specific to this exact business idea.`,
    userPrompt: `Startup Name: ${startup.name}
Industry: ${startup.industry}
Description: ${startup.description}
Target Market: ${startup.targetMarket}
Budget Range: ${startup.budgetRange}

Generate exactly 3 distinct customer personas and 3-5 real-sounding competitors relevant to this specific industry and market.`,
  };
}
