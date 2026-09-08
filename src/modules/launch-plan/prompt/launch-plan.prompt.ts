import { Startup } from 'src/modules/startup/entities/startup.entity';

export function buildLaunchPlanPrompt(startup: Startup) {
  const today = new Date().toISOString().split('T')[0];
  return {
    systemPrompt: `You are a startup launch strategist. Recommend a realistic launch date and a concrete, non-generic pre-launch checklist, launch-day schedule, and first-30-day roadmap. Every checklist item, schedule entry, and roadmap week must be distinct — never repeat the same item twice.`,
    userPrompt: `Startup: ${startup.name} (${startup.industry})
Description: ${startup.description}
Budget Range: ${startup.budgetRange}
Today's date: ${today}

Recommend a launch date 30-60 days from today with a rationale tied to this specific industry (e.g. seasonal timing, day-of-week buying patterns). Generate exactly 8-10 distinct pre-launch checklist items across categories like Branding, Website, Operations, Partnerships, Marketing. Generate an hour-by-hour launch-day schedule with 5-6 DISTINCT time slots and tasks (e.g. 8:00 AM, 10:00 AM, 12:00 PM, etc — not the same task repeated). Generate a 4-week roadmap (Week 1 through Week 4), each with a unique title, 2-3 goals, and 2-3 success metrics — do not repeat Week 1's content for other weeks.`,
  };
}
