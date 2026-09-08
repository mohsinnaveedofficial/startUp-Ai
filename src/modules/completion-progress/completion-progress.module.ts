import { Module } from '@nestjs/common';
import { CompletionProgressService } from './completion-progress.service';
import { CompletionProgressController } from './completion-progress.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompletionProgress } from './entities/completion-progress.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CompletionProgress])],
  controllers: [CompletionProgressController],
  providers: [CompletionProgressService],
  exports: [CompletionProgressService],
})
export class CompletionProgressModule {}
