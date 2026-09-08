import { Controller, Post, Param, Req, Get } from '@nestjs/common';
import { ValidationService } from './validation.service';

@Controller('startups/:startupId/idea-validation')
export class ValidationController {
  constructor(private readonly validationService: ValidationService) {}

  @Post('generate')
  create(@Param('startupId') startupId: string, @Req() req) {
    return this.validationService.generate(startupId, req.user.id);
  }

  @Get()
  findone(@Param('startupId') startupId: string, @Req() req) {
    return this.validationService.findByStartup(startupId, req.user.id);
  }
}
