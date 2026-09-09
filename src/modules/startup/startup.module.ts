import { forwardRef, Module } from '@nestjs/common';
import { StartupService } from './startup.service';
import { StartupController } from './startup.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Startup } from './entities/startup.entity';
import { UserModule } from '../user/user.module';
import { CompletionProgressModule } from '../completion-progress/completion-progress.module';
import { GenerationJobModule } from '../generation-job/generation-job.module';
import { GenerateAllModule } from '../generate-all/generate-all.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Startup]),
    UserModule,
    CompletionProgressModule,
    GenerationJobModule,
    forwardRef(() => GenerateAllModule),
  ],
  controllers: [StartupController],
  providers: [StartupService],
  exports: [StartupService],
})
export class StartupModule {}
