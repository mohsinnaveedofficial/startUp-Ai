import {
  BeforeInsert,
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import * as bycrpt from 'bcrypt';
import { PlanType } from '../enums/plan.enum';
import { Startup } from 'src/modules/startup/entities/startup.entity';

//user
@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column()
  passwordHash: string;

  @Column({ nullable: true, type: 'text' })
  hashRefreshToken?: string | null;

  @Column({ nullable: true })
  bio?: string;

  @Column({ nullable: true })
  phoneNumber?: string;

  @Column({ nullable: true })
  profileImage?: string;

  @Column({ type: 'enum', enum: PlanType, default: PlanType.FREE })
  plan: PlanType;

  @Column({ type: 'varchar', nullable: true, unique: true })
  stripeCustomerId?: string | null;

  @Column({ type: 'varchar', nullable: true })
  stripeSubscriptionId?: string | null;

  @Column({ type: 'varchar', nullable: true })
  stripeSubscriptionStatus?: string | null;

  @Column({ nullable: true, type: 'timestamptz' })
  subscriptionCurrentPeriodEnd?: Date | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => Startup, (startup) => startup.user)
  startup: Startup[];

  @BeforeInsert()
  async hashPassword() {
    this.passwordHash = await bycrpt.hash(this.passwordHash, 10);
  }
}
