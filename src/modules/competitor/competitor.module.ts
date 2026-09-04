import { Module } from '@nestjs/common';
import { CompetitorService } from './competitor.service';
import { CompetitorController } from './competitor.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Competitor } from './entities/competitor.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Competitor])],
  controllers: [CompetitorController],
  providers: [CompetitorService],
})
export class CompetitorModule {}
