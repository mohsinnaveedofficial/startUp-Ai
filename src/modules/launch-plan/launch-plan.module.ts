import { Module } from '@nestjs/common';
import { LaunchPlanService } from './launch-plan.service';
import { LaunchPlanController } from './launch-plan.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LaunchPlan } from './entities/launch-plan.entity';

@Module({
  imports: [TypeOrmModule.forFeature([LaunchPlan])],
  controllers: [LaunchPlanController],
  providers: [LaunchPlanService],
})
export class LaunchPlanModule {}
