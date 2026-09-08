import { Financial } from 'src/modules/financial/entities/financial.entity';
import { Startup } from 'src/modules/startup/entities/startup.entity';

export function buildGrowthPlanPrompt(startup: Startup, financials: Financial) {
  return {
    systemPrompt: `You are a startup growth strategist. Build a 3-year growth trajectory, key growth levers, KPIs, a phased scaling strategy, and risk mitigation. Every growth lever, KPI category, scaling phase, and risk must be distinct from the others — never repeat the same lever or phase twice.`,
    userPrompt: `Startup: ${startup.name} (${startup.industry})
Description: ${startup.description}

Already-established financials (Year 1 revenue is fixed, do not change it):
- Year 1 Revenue: ${financials.year1Revenue}
- Year 3 Revenue: ${financials.year3Revenue}
- Initial Investment: ${financials.initialInvestment}

Generate a 3-year trajectory where Year 1 revenue matches ${financials.year1Revenue} exactly and Year 3 matches ${financials.year3Revenue} exactly (fill in a realistic Year 2 between them), with plausible customer counts and city/market counts per year. Generate exactly 4-5 DISTINCT growth levers (no repeats). KPIs grouped into exactly 3 categories: Growth Metrics, Financial Metrics, Operational Metrics, each with 3 metrics (current vs target). A 4-phase scaling strategy (Foundation, Local Dominance, Regional Expansion, National Growth or equivalent for this industry) with increasing investment per phase. 3-4 DISTINCT risks with mitigation strategies (no repeats).`,
  };
}
