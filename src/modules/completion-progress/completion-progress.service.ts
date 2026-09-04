import { Injectable } from '@nestjs/common';
import { CreateCompletionProgressDto } from './dto/create-completion-progress.dto';
import { UpdateCompletionProgressDto } from './dto/update-completion-progress.dto';

@Injectable()
export class CompletionProgressService {
  create(createCompletionProgressDto: CreateCompletionProgressDto) {
    return 'This action adds a new completionProgress';
  }

  findAll() {
    return `This action returns all completionProgress`;
  }

  findOne(id: number) {
    return `This action returns a #${id} completionProgress`;
  }

  update(id: number, updateCompletionProgressDto: UpdateCompletionProgressDto) {
    return `This action updates a #${id} completionProgress`;
  }

  remove(id: number) {
    return `This action removes a #${id} completionProgress`;
  }
}
