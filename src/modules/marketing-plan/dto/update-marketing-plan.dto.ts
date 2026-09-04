import { PartialType } from '@nestjs/mapped-types';
import { CreateMarketingPlanDto } from './create-marketing-plan.dto';

export class UpdateMarketingPlanDto extends PartialType(CreateMarketingPlanDto) {}
