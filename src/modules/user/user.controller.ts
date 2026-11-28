import { Body, Controller, Delete, Get, Patch, Post, Req } from '@nestjs/common';
import { UserService } from './user.service';
import { PlanType } from './enums/plan.enum';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  async UserProfile(@Req() req) {
    const user = await this.userService.findOne(req.user.id);
    if (!user) return user;
    const { hashRefreshToken, ...profile } = user;
    return profile;
  }

  @Patch()
  updateProfile(
    @Req() req,
    @Body()
    body: {
      name?: string;
      email?: string;
      bio?: string;
      phoneNumber?: string;
      plan?: PlanType;
    },
  ) {
    return this.userService.updateProfile(req.user.id, body);
  }

  @Post('password')
  changePassword(
    @Req() req,
    @Body() body: { currentPassword: string; newPassword: string },
  ) {
    return this.userService.changePassword(
      req.user.id,
      body.currentPassword,
      body.newPassword,
    );
  }

  @Delete()
  remove(@Req() req) {
    return this.userService.remove(req.user.id);
  }
}
