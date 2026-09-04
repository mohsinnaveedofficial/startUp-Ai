import { PartialType } from '@nestjs/mapped-types';
import { CreateGrowthPlanDto } from './create-growth-plan.dto';

export class UpdateGrowthPlanDto extends PartialType(CreateGrowthPlanDto) {}
