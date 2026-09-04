import { Module } from '@nestjs/common';
import { FinancialService } from './financial.service';
import { FinancialController } from './financial.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Financial } from './entities/financial.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Financial])],
  controllers: [FinancialController],
  providers: [FinancialService],
})
export class FinancialModule {}
