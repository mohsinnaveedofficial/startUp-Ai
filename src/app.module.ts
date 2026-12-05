import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { StartupModule } from './modules/startup/startup.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import jwtConfig from './modules/auth/config/jwt.config';
import { APP_GUARD } from '@nestjs/core';
import { JwthAuthGuard } from './modules/auth/guards/jwt-auth/jwt-auth.guard';
import { ValidationModule } from './modules/validation/validation.module';
import { BusinessPlanModule } from './modules/business-plan/business-plan.module';
import { PersonaModule } from './modules/persona/persona.module';
import { CompetitorModule } from './modules/competitor/competitor.module';
import { BrandModule } from './modules/brand/brand.module';
import { FinancialModule } from './modules/financial/financial.module';
import { MarketingPlanModule } from './modules/marketing-plan/marketing-plan.module';
import { LaunchPlanModule } from './modules/launch-plan/launch-plan.module';
import { GrowthPlanModule } from './modules/growth-plan/growth-plan.module';
import { CompletionProgressModule } from './modules/completion-progress/completion-progress.module';
import { AiModule } from './modules/ai/ai.module';
import { GenerationJobModule } from './modules/generation-job/generation-job.module';
import { GenerateAllModule } from './modules/generate-all/generate-all.module';
import { BillingModule } from './modules/billing/billing.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [jwtConfig] }),
    AuthModule,
    UserModule,
    StartupModule,
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        port: config.get<number>('DB_PORT'),
        username: config.get<string>('DB_USERNAME'),
        password: config.get<string>('DB_PASSWORD'),
        host: config.get<string>('DB_HOST'),
        database: config.get<string>('DB_DATABASE'),
        synchronize: config.get('DB_SYNCHRONIZE'),
        autoLoadEntities: true,
      }),
    }),
    ValidationModule,
    BusinessPlanModule,
    PersonaModule,
    CompetitorModule,
    BrandModule,
    FinancialModule,
    MarketingPlanModule,
    LaunchPlanModule,
    GrowthPlanModule,
    CompletionProgressModule,
    AiModule,
    GenerationJobModule,
    GenerateAllModule,
    BillingModule,
  ],
  controllers: [AppController],
  providers: [AppService, { provide: APP_GUARD, useClass: JwthAuthGuard }],
})
export class AppModule {}
