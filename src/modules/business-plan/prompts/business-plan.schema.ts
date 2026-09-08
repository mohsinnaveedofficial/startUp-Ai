import { Startup } from 'src/modules/startup/entities/startup.entity';
import { Validation } from 'src/modules/validation/entities/validation.entity';

export function buildBusinessPlanPrompt(
  startup: Startup,
  validation: Validation,
) {
  return {
    systemPrompt: `You are a startup strategist writing an investor-facing business plan. You must stay consistent with the market research already completed — do not invent a different market size or competitive landscape than what's given.`,
    userPrompt: `Startup Name: ${startup.name}
Industry: ${startup.industry}
Description: ${startup.description}
Budget Range: ${startup.budgetRange}

Already-validated market research (use these exact figures, don't contradict them):
- Market Size: ${validation.marketSize}
- Growth Rate: ${validation.growthRate}%
- Target Customers: ${validation.targetCustomers}
- Top competitors: ${validation.competitors.map((c) => c.name).join(', ')}

Generate exactly 3 problem points, 3-4 solution points, a TAM/SAM breakdown consistent with the ${validation.marketSize} market size figure, a revenue model (2-4 streams, percentages must sum to 100), and a cost structure appropriate for a ${startup.budgetRange} budget.`,
  };
}
