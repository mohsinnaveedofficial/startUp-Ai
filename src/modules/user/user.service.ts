import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';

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
    return this.userRepo.findOne({
      where: { id },
      select: {
        name: true,
        bio: true,
        createdAt: true,
        email: true,
        hashRefreshToken: true,
        id: true,
        phoneNumber: true,
        profileImage: true,
        updatedAt: true,
      },
    });
  }
}
