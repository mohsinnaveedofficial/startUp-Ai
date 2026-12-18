import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Profile, Strategy } from 'passport-google-oauth20';
import { UserService } from '../../user/user.service';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(private readonly userService: UserService) {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const callbackURL = process.env.GOOGLE_REDIRECT_URI;
    if (!clientId || !clientSecret || !callbackURL) {
      throw new Error(
        'Google OAuth requires GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REDIRECT_URI.',
      );
    }

    super({
      clientID: clientId,
      clientSecret,
      callbackURL,
      scope: ['email', 'profile'],
      state: true,
    });
  }

  async validate(
    _accessToken: string,
    _refreshToken: string,
    profile: Profile,
  ) {
    const email = profile.emails?.find(
      (candidate) => candidate.verified,
    )?.value;
    if (!email || profile._json.email_verified !== true) {
      throw new UnauthorizedException('Google email must be verified');
    }

    const { user, isNewUser } = await this.userService.findOrCreateGoogleUser({
      email,
      name: profile.displayName || email.split('@')[0],
      profileImage: profile.photos?.[0]?.value,
    });

    return { id: user.id, isNewUser };
  }
}
