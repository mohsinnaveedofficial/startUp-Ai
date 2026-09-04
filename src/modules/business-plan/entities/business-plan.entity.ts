import { Startup } from 'src/modules/startup/entities/startup.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
} from 'typeorm';

interface TitledPoint {
  title: string;
  description: string;
}

interface RevenueStreamItem {
  name: string;
  percent: number;
  note: string;
}

interface CostItem {
  category: string;
  amount: number;
}

@Entity()
export class BusinessPlan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => Startup, (s) => s.businessPlan, { onDelete: 'CASCADE' })
  @JoinColumn()
  startup: Startup;

  @Column()
  startupId: string;

  @Column('text')
  executiveSummary: string;

  @Column({ type: 'jsonb' })
  problems: TitledPoint[];

  @Column({ type: 'jsonb' })
  solutions: TitledPoint[];

  @Column()
  tam: string;

  @Column('text')
  tamDescription: string;

  @Column()
  sam: string;

  @Column('text')
  samDescription: string;

  @Column({ type: 'jsonb' })
  revenueModel: RevenueStreamItem[];

  @Column({ type: 'jsonb' })
  costStructure: CostItem[];
}
