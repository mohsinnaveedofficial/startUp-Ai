import { Module } from '@nestjs/common';
import { GenerationJobService } from './generation-job.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GenerationJob } from './entities/generation-job.entity';

@Module({
  imports: [TypeOrmModule.forFeature([GenerationJob])],
  providers: [GenerationJobService],
  exports: [GenerationJobService],
})
export class GenerationJobModule {}
