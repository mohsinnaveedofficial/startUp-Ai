import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { PlanType } from './enums/plan.enum';
import { randomBytes } from 'crypto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto) {
    const user = this.userRepo.create({
      name: createUserDto.name,
      email: createUserDto.email,
      passwordHash: createUserDto.password,
    });

    return await this.userRepo.save(user);
  }

  async findOrCreateGoogleUser(profile: {
    email: string;
    name: string;
    profileImage?: string;
  }) {
    const email = profile.email.toLowerCase();
    const existing = await this.userRepo
      .createQueryBuilder('user')
      .where('LOWER(user.email) = :email', { email })
      .getOne();
    if (existing) return { user: existing, isNewUser: false };

    const user = this.userRepo.create({
      name: profile.name,
      email,
      profileImage: profile.profileImage,
      passwordHash: randomBytes(32).toString('hex'),
    });

    try {
      return { user: await this.userRepo.save(user), isNewUser: true };
    } catch (error) {
      if (error.code === '23505') {
        const account = await this.userRepo
          .createQueryBuilder('user')
          .where('LOWER(user.email) = :email', { email })
          .getOne();
        if (account) return { user: account, isNewUser: false };
      }
      throw error;
    }
  }

  async findByEmail(email: string) {
    const user = await this.userRepo.findOne({ where: { email } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async UpdateRefreshToken(userId: string, refreshToken: string | null) {
    return await this.userRepo.update(
      { id: userId },
      { hashRefreshToken: refreshToken },
    );
  }

  async findOne(id: string) {
    const user = await this.userRepo.findOne({
      where: { id },
      select: {
        name: true,
        bio: true,
        createdAt: true,
        email: true,
        hashRefreshToken: true,
        id: true,
        phoneNumber: true,
        plan: true,
        profileImage: true,
        updatedAt: true,
      },
    });
    if (!user) return user;
    return {
      ...user,
      projectLimit: user.plan === PlanType.FREE ? 1 : [PlanType.PLUS, PlanType.STARTER].includes(user.plan) ? 5 : 20,
      features: { website: user.plan !== PlanType.FREE, logoGeneration: user.plan !== PlanType.FREE },
    };
  }

  async updateProfile(
    id: string,
    dto: {
      name?: string;
      email?: string;
      bio?: string;
      phoneNumber?: string;
    },
  ) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    if (dto.name !== undefined) user.name = dto.name;
    if (dto.email !== undefined) user.email = dto.email;
    if (dto.bio !== undefined) user.bio = dto.bio;
    if (dto.phoneNumber !== undefined) user.phoneNumber = dto.phoneNumber;
    try {
      const saved = await this.userRepo.save(user);
      return this.toProfile(saved);
    } catch (error) {
      if (error.code === '23505') {
        throw new ConflictException('Email already exists');
      }
      throw error;
    }
  }

  async changePassword(
    id: string,
    currentPassword: string,
    newPassword: string,
  ) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const matches = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!matches) {
      throw new UnauthorizedException('Current password is incorrect');
    }
    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await this.userRepo.save(user);
    return { message: 'Password updated' };
  }

  async remove(id: string) {
    const deleted = await this.userRepo.delete(id);
    if (!deleted.affected) {
      throw new NotFoundException('User not found');
    }
    return { message: 'Account deleted' };
  }

  private toProfile(user: User) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      bio: user.bio,
      phoneNumber: user.phoneNumber,
      profileImage: user.profileImage,
      plan: user.plan,
      projectLimit: user.plan === PlanType.FREE ? 1 : [PlanType.PLUS, PlanType.STARTER].includes(user.plan) ? 5 : 20,
      features: { website: user.plan !== PlanType.FREE, logoGeneration: user.plan !== PlanType.FREE },
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
