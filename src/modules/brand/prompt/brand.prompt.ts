import { Startup } from 'src/modules/startup/entities/startup.entity';

export function buildBrandPrompt(startup: Startup) {
  return {
    systemPrompt: `You are a brand strategist and identity designer. Given a startup, generate a cohesive brand identity — name options, a color palette that fits the industry and target audience psychologically, brand voice, typography, and real-world brand application ideas.`,
    userPrompt: `Startup working name: ${startup.name}
Industry: ${startup.industry}
Description: ${startup.description}
Target Market: ${startup.targetMarket}

Generate exactly 3 alternate brand name options with taglines (these can differ from the working name — offer real creative alternatives). A 5-color hex palette (primary, secondary, accent, dark, light) that fits the industry's emotional tone. 4 brand voice tags. One primary font family (choose a real, commonly available font like Inter, Poppins, DM Sans, Playfair Display, etc. appropriate to the brand voice). 3 brand application ideas relevant to this specific business type (not generic — e.g. a food business gets packaging, a SaaS gets a dashboard UI kit, a consultancy gets a pitch deck template).`,
  };
}
