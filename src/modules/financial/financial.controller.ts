import { Controller, Get, Post, Param, Req } from '@nestjs/common';
import { FinancialService } from './financial.service';

@Controller('startups/:startupId/financials')
export class FinancialController {
  constructor(private readonly financialService: FinancialService) {}

  @Post('generate')
  create(@Param('startupId') id: string, @Req() req) {
    return this.financialService.generate(id, req.user.id);
  }

  @Get()
  findOne(@Param('startupId') id: string, @Req() req) {
    return this.financialService.findByStartup(id, req.user.id);
  }
}
