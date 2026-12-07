import { IsIn, IsNotEmpty, IsOptional, IsString, IsUrl } from 'class-validator';
import { PlanType } from '../../user/enums/plan.enum';

export class CreateCheckoutDto {
  @IsIn([PlanType.PLUS, PlanType.PRO])
  plan: PlanType.PLUS | PlanType.PRO;

  @IsOptional()
  @IsUrl({ require_tld: false })
  successUrl?: string;

  @IsOptional()
  @IsUrl({ require_tld: false })
  cancelUrl?: string;
}

export class CreatePortalDto {
  @IsOptional()
  @IsUrl({ require_tld: false })
  returnUrl?: string;
}

export class ConfirmCheckoutDto {
  @IsString()
  @IsNotEmpty()
  sessionId: string;
}
