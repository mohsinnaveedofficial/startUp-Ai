import {
  Controller,
  Get,
  Post,
  Body,
  Req,
  HttpCode,
  HttpStatus,
  UseGuards,
  Res,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { CreateUserDto } from '../user/dto/create-user.dto';
import { Public } from './decorators/public.decorator';
import { RefreshAuthGuard } from './guards/refresh-auth/refresh-auth.guard';
import { JwthAuthGuard } from './guards/jwt-auth/jwt-auth.guard';
import { LocalAuthGuard } from './guards/local-auth/local-auth.guard';
import { GoogleAuthGuard } from './guards/google-auth.guard';

interface AuthenticatedRequest extends Request {
  user: { id: string; isNewUser?: boolean };
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('signup')
  signup(@Body() userDto: CreateUserDto) {
    return this.authService.create(userDto);
  }

  @Public()
  @HttpCode(HttpStatus.OK)
  @UseGuards(LocalAuthGuard)
  @Post('signin')
  signin(@Req() req: AuthenticatedRequest) {
    return this.authService.login(req.user.id);
  }

  @Public()
  @Get('google')
  @UseGuards(GoogleAuthGuard)
  startGoogleSignIn() {
    return;
  }

  @Public()
  @Get('google/callback')
  @UseGuards(GoogleAuthGuard)
  async completeGoogleSignIn(
    @Req() request: AuthenticatedRequest,
    @Res() response: Response,
  ) {
    const session = await this.authService.login(request.user.id);
    const frontendUrl = process.env.FRONTEND_URL;
    if (!frontendUrl) {
      return response
        .status(HttpStatus.INTERNAL_SERVER_ERROR)
        .send(
          'Google sign-in is not fully configured. Set FRONTEND_URL on the backend.',
        );
    }

    const callbackUrl = new URL(
      '/auth/google/callback',
      frontendUrl.endsWith('/') ? frontendUrl : `${frontendUrl}/`,
    );
    callbackUrl.hash = new URLSearchParams({
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
      isNewUser: String(request.user.isNewUser === true),
    }).toString();
    response.setHeader('Cache-Control', 'no-store');
    return response.redirect(callbackUrl.toString());
  }

  @Public()
  @UseGuards(RefreshAuthGuard)
  @Post('refresh')
  async refresh(@Req() req: AuthenticatedRequest) {
    return this.authService.refreshToken(req.user.id);
  }

  @UseGuards(JwthAuthGuard)
  @Post('signout')
  async signOut(@Req() req: AuthenticatedRequest) {
    await this.authService.signOut(req.user.id);
    return { message: 'signout successfully' };
  }
}
