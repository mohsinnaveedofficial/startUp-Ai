import { Body, Controller, Get, Headers, Post, Req } from '@nestjs/common';
import { BillingService } from './billing.service';
import { ConfirmCheckoutDto, CreateCheckoutDto, CreatePortalDto } from './dto/create-checkout.dto';
import { Public } from '../auth/decorators/public.decorator';

@Controller('billing')
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Get('plans')
  plans() {
    return this.billingService.getPlans();
  }

  @Post('checkout')
  createCheckout(@Req() req, @Body() body: CreateCheckoutDto) {
    return this.billingService.createCheckout(req.user.id, body);
  }

  @Post('confirm-checkout')
  confirmCheckout(@Req() req, @Body() body: ConfirmCheckoutDto) {
    return this.billingService.confirmCheckout(req.user.id, body.sessionId);
  }

  @Post('portal')
  createPortal(@Req() req, @Body() body: CreatePortalDto) {
    return this.billingService.createPortal(req.user.id, body);
  }

  @Post('webhook')
  @Public()
  webhook(@Req() req, @Headers('stripe-signature') signature: string) {
    return this.billingService.handleWebhook(req.rawBody, signature);
  }
}
