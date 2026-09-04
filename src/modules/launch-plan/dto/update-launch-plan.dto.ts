import { PartialType } from '@nestjs/mapped-types';
import { CreateLaunchPlanDto } from './create-launch-plan.dto';

export class UpdateLaunchPlanDto extends PartialType(CreateLaunchPlanDto) {}
