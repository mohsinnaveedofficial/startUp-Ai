import { IsEnum, IsString } from 'class-validator';
import { Industry } from '../enums/industry.enum';

export class CreateStartupDto {
  @IsString()
  name: string;

  @IsString()
  description: string;

  @IsEnum(Industry)
  industry: Industry;

  @IsString()
  targetMarket: string;

  @IsString()
  budgetRange: string;

  @IsString()
  country: string;
}
