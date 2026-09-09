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
import { StartupService } from './startup.service';
import { CreateStartupDto } from './dto/create-startup.dto';
import { UpdateStartupDto } from './dto/update-startup.dto';

@Controller('startup')
export class StartupController {
  constructor(private readonly startupService: StartupService) {}

  @Post()
  create(@Req() req, @Body() createStartupDto: CreateStartupDto) {
    return this.startupService.create(req.user.id, createStartupDto);
  }

  @Post(':id/generate')
  generate(@Param('id') id: string, @Req() req) {
    return this.startupService.generate(id, req.user.id);
  }

  @Get()
  findAll(@Req() req) {
    return this.startupService.findAll(req.user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Req() req) {
    return this.startupService.findOne(id, req.user.id);
  }

  @Get(':id/detail')
  findOneDetails(@Param('id') id: string, @Req() req) {
    return this.startupService.findOneDetails(id, req.user.id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateStartupDto: UpdateStartupDto,
    @Req() req,
  ) {
    return this.startupService.update(id, updateStartupDto, req.user.id);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Req() req) {
    return this.startupService.remove(id, req.user.id);
  }
}
