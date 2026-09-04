import { PartialType } from '@nestjs/mapped-types';
import { CreateCompletionProgressDto } from './create-completion-progress.dto';

export class UpdateCompletionProgressDto extends PartialType(CreateCompletionProgressDto) {}
