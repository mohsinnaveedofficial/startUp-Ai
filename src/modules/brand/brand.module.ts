import { Module } from '@nestjs/common';
import { BrandService } from './brand.service';
import { BrandController } from './brand.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Brand } from './entities/brand.entity';
import { AiModule } from '../ai/ai.module';
import { StartupModule } from '../startup/startup.module';
import { CompletionProgressModule } from '../completion-progress/completion-progress.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Brand]),
    AiModule,
    StartupModule,
    CompletionProgressModule,
  ],
  controllers: [BrandController],
  providers: [BrandService],
})
export class BrandModule {}
