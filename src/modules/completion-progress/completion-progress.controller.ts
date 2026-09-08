import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { CompletionProgressService } from './completion-progress.service';

@Controller('completion-progress')
export class CompletionProgressController {
  constructor(
    private readonly completionProgressService: CompletionProgressService,
  ) {}
}
