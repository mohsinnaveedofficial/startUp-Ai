import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { CompletionProgressService } from './completion-progress.service';
import { CreateCompletionProgressDto } from './dto/create-completion-progress.dto';
import { UpdateCompletionProgressDto } from './dto/update-completion-progress.dto';

@Controller('completion-progress')
export class CompletionProgressController {
  constructor(private readonly completionProgressService: CompletionProgressService) {}

  @Post()
  create(@Body() createCompletionProgressDto: CreateCompletionProgressDto) {
    return this.completionProgressService.create(createCompletionProgressDto);
  }

  @Get()
  findAll() {
    return this.completionProgressService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.completionProgressService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateCompletionProgressDto: UpdateCompletionProgressDto) {
    return this.completionProgressService.update(+id, updateCompletionProgressDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.completionProgressService.remove(+id);
  }
}
