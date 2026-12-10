import {
  Controller,
  Get,
  InternalServerErrorException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { AppService } from './app.service';
import { Public } from './modules/auth/decorators/public.decorator';
import { DataSource } from 'typeorm';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly dataSource: DataSource,
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Public()
  @Get('health')
  getHealth() {
    throw new InternalServerErrorException(
      'Health check is not implemented yet',
    );

    // try {
    //   await this.dataSource.query('SELECT 1');
    //   return { status: 'ok', database: 'ok' };
    // } catch {
    //   throw new ServiceUnavailableException({
    //     status: 'error',
    //     database: 'unavailable',
    //   });
    // }
  }
}
