import { Brand } from 'src/modules/brand/entities/brand.entity';
import { BusinessPlan } from 'src/modules/business-plan/entities/business-plan.entity';
import { CompletionProgress } from 'src/modules/completion-progress/entities/completion-progress.entity';
import { Financial } from 'src/modules/financial/entities/financial.entity';
import { GrowthPlan } from 'src/modules/growth-plan/entities/growth-plan.entity';
import { LaunchPlan } from 'src/modules/launch-plan/entities/launch-plan.entity';
import { MarketingPlan } from 'src/modules/marketing-plan/entities/marketing-plan.entity';
import { User } from 'src/modules/user/entities/user.entity';
import { Validation } from 'src/modules/validation/entities/validation.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Industry } from '../enums/industry.enum';

@Entity()
export class Startup {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'enum', enum: Industry })
  industry: Industry;

  @Column({ type: 'text' })
  description: string;

  @Column()
  targetMarket: string;

  @Column()
  budgetRange: string;

  @ManyToOne(() => User, (user) => user.startup, { onDelete: 'CASCADE' })
  user: User;

  @OneToOne(() => Validation, (v) => v.startup)
  validationReport: Validation;

  @OneToOne(() => CompletionProgress, (p) => p.startup)
  progress: CompletionProgress;

  @OneToOne(() => BusinessPlan, (b) => b.startup)
  businessPlan: BusinessPlan;

  @OneToOne(() => Brand, (b) => b.startup)
  brand: Brand;

  @OneToOne(() => Financial, (f) => f.startup)
  financials: Financial;

  //   @OneToMany(() => WebsitePage, (p) => p.startup)
  //   websitePages: WebsitePage[];

  @OneToOne(() => MarketingPlan, (m) => m.startup)
  marketingPlan: MarketingPlan;

  @OneToOne(() => LaunchPlan, (l) => l.startup)
  launchPlan: LaunchPlan;

  @OneToOne(() => GrowthPlan, (g) => g.startup)
  growthPlan: GrowthPlan;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
