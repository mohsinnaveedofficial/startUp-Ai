import { registerAs } from '@nestjs/config';
import { JwtSignOptions } from '@nestjs/jwt';

export default registerAs('refresh', (): JwtSignOptions => ({
  secret: process.env.REFRESH_JWT_SECRET,
  expiresIn: '7d',
}));
