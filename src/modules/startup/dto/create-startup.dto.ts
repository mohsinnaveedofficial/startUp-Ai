import { IsEnum, IsString } from 'class-validator';
import { Industry } from '../enums/industry.enum';
import { ApiProperty } from '@nestjs/swagger';

export class CreateStartupDto {
  @ApiProperty({
    example: 'AI Health Assistant',
    description: 'Name of the startup',
  })
  @IsString()
  name: string;

  @ApiProperty({
    example: 'An AI-powered platform that helps patients manage their health.',
    description: 'Description of the startup',
  })
  @IsString()
  description: string;

  @ApiProperty({
    enum: Industry,
    example: Industry.Technology,
    description: 'Industry in which the startup operates',
  })
  @IsEnum(Industry)
  industry: Industry;

  @ApiProperty({
    example: 'Healthcare providers and patients in the US market',
    description: 'Target market for the startup',
  })
  @IsString()
  targetMarket: string;

  @ApiProperty({
    example: '$50,000 - $100,000',
    description: 'Estimated budget range',
  })
  @IsString()
  budgetRange: string;

  @ApiProperty({
    example: 'United States',
    description: 'Country where the startup operates',
  })
  @IsString()
  country: string;
}
