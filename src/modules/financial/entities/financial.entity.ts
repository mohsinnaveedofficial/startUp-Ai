import { Startup } from 'src/modules/startup/entities/startup.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
} from 'typeorm';

interface RevenueStreamItem {
  name: string;
  percent: number;
  amount: number;
  note: string;
}

interface CostItem {
  category: string;
  amount: number;
}

interface ProjectionPoint {
  month: number;
  value: number;
}

interface PricingGroup {
  label: string;
  items: { name: string; value: string }[];
}

@Entity()
export class Financial {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => Startup, (s) => s.financials, { onDelete: 'CASCADE' })
  @JoinColumn()
  startup: Startup;

  @Column()
  startupId: string;

  @Column('float')
  initialInvestment: number;

  @Column()
  breakEvenMonths: number;

  @Column('float')
  year1Revenue: number;

  @Column('float')
  year3Revenue: number;

  @Column({ type: 'jsonb' })
  revenueStreams: RevenueStreamItem[];

  @Column({ type: 'jsonb' })
  pricingGroups: PricingGroup[];

  @Column({ type: 'jsonb' })
  projection: ProjectionPoint[];

  @Column({ type: 'jsonb' })
  fixedCosts: CostItem[];

  @Column({ type: 'jsonb' })
  variableCosts: CostItem[];

  @Column()
  breakEvenOrders: number;

  @Column({ type: 'jsonb' })
  fundingItems: CostItem[];
}
