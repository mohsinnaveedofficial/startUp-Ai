import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
} from '@nestjs/common';
import { BrandService } from './brand.service';

@Controller('startups/:startupId/brand')
export class BrandController {
  constructor(private readonly brandService: BrandService) {}

  @Post('generate')
  create(@Param('startupId') id: string, @Req() req) {
    return this.brandService.generate(id, req.user.id);
  }

  @Post('logo/generate')
  generateLogo(@Param('startupId') id: string, @Req() req) {
    return this.brandService.generateLogo(id, req.user.id);
  }

  @Get()
  findOne(@Param('startupId') id: string, @Req() req) {
    return this.brandService.findByStartup(id, req.user.id);
  }

  @Patch('select-name')
  selectName(
    @Param('startupId') startupId: string,
    @Req() req,
    @Body('name') name: string,
  ) {
    return this.brandService.selectName(startupId, req.user.id, name);
  }
}
