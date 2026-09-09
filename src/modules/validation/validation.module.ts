import { forwardRef, Module } from '@nestjs/common';
import { ValidationService } from './validation.service';
import { ValidationController } from './validation.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Validation } from './entities/validation.entity';
import { StartupModule } from '../startup/startup.module';
import { AiModule } from '../ai/ai.module';
import { CompletionProgressModule } from '../completion-progress/completion-progress.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Validation]),
    forwardRef(() => StartupModule),
    AiModule,
    CompletionProgressModule,
  ],
  controllers: [ValidationController],
  providers: [ValidationService],
  exports: [ValidationService],
})
export class ValidationModule {}
