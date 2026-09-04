import { Startup } from 'src/modules/startup/entities/startup.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
} from 'typeorm';

interface MarketingChannel {
  name: string;
  priority: 'High' | 'Medium' | 'Low';
  description: string;
  budget: number;
  roi: number;
}

interface CalendarItem {
  day: number;
  platform: string;
  contentType: string;
  topic: string;
  status: 'Scheduled' | 'Draft' | 'Published';
}

interface BudgetItem {
  channel: string;
  amount: number;
}

@Entity('marketing_plans')
export class MarketingPlan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => Startup, (s) => s.marketingPlan, { onDelete: 'CASCADE' })
  @JoinColumn()
  startup: Startup;

  @Column()
  startupId: string;

  @Column({ type: 'jsonb' })
  channels: MarketingChannel[];

  @Column({ type: 'jsonb' })
  calendar: CalendarItem[];

  @Column({ type: 'jsonb' })
  monthlyBudget: BudgetItem[];

  @Column('float')
  totalBudget: number;
}
