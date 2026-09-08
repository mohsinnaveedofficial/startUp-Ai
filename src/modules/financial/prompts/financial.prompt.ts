import { BusinessPlan } from 'src/modules/business-plan/entities/business-plan.entity';
import { Startup } from 'src/modules/startup/entities/startup.entity';
import { Validation } from 'src/modules/validation/entities/validation.entity';

export function buildFinancialsPrompt(
  startup: Startup,
  businessPlan: BusinessPlan,
  validation: Validation,
) {
  return {
    systemPrompt: `You are a financial analyst building a startup's financial model. You must stay consistent with the business plan already written — use its revenue model as the basis for revenue streams, don't invent a different one.`,
    userPrompt: `Startup: ${startup.name} (${startup.industry})
Budget Range: ${startup.budgetRange}
Market Size: ${validation.marketSize}

Existing revenue model from the business plan (build your revenueStreams from this, don't contradict the percentages):
${JSON.stringify(businessPlan.revenueModel)}

Existing cost structure (initial setup costs, already fixed — do not restate these, they're handled separately):
${JSON.stringify(businessPlan.costStructure)}

Generate: realistic year1Revenue and year3Revenue projections appropriate for this market size and budget; a 36-month revenue projection array (month 1-36, gradual realistic growth, not linear); monthly fixedCosts and per-unit variableCosts appropriate for this business type; breakEvenMonths and breakEvenOrders consistent with those costs; 2-3 pricingGroups (e.g. "Customer Pricing", and only include a second group like "Partner Commission" if this business model genuinely has a supply-side partner — most businesses only need one group).`,
  };
}
