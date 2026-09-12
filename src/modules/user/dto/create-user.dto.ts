import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({
    name: 'name',
    example: 'John Doe',
  })
  @IsString()
  name: string;

  @ApiProperty({
    name: 'email',
    example: 'abc@example.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    name: 'password',
    example: 'Password123',
  })
  @IsString()
  password: string;
}
