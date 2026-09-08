import { BusinessPlan } from 'src/modules/business-plan/entities/business-plan.entity';
import { Startup } from 'src/modules/startup/entities/startup.entity';

export function buildMarketingPrompt(
  startup: Startup,
  businessPlan: BusinessPlan,
) {
  return {
    systemPrompt: `You are a growth marketer building a launch marketing plan. Recommend channels genuinely suited to this specific business's target audience — don't default to a generic template of channels every startup gets.`,
    userPrompt: `Startup: ${startup.name} (${startup.industry})
Description: ${startup.description}
Target Market: ${startup.targetMarket}
Budget Range: ${startup.budgetRange}
Key solutions being marketed: ${JSON.stringify(businessPlan.solutions.map((s) => s.title))}

Generate 5-6 recommended marketing channels appropriate for this specific audience (a B2B SaaS and a consumer food app should get very different channel mixes) with realistic monthly budgets that sum to something reasonable for a ${startup.budgetRange} startup, and a 14-day content calendar (not 30 — keep it focused) with varied platforms, content types, and topics genuinely relevant to this business — no two calendar entries should have the same topic.`,
  };
}
