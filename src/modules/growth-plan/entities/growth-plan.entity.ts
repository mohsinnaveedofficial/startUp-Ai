import { Startup } from 'src/modules/startup/entities/startup.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
} from 'typeorm';

interface TrajectoryYear {
  year: number;
  revenue: number;
  customers: number;
  cities: number;
}

interface GrowthLever {
  title: string;
  impact: 'High' | 'Medium' | 'Low';
  description: string;
  actionItems: string[];
}

interface KpiGroup {
  category: string;
  metrics: { name: string; current: string; target: string }[];
}

interface ScalingPhase {
  name: string;
  months: string;
  objective: string;
  investment: number;
  keyObjectives: string[];
}

interface RiskItem {
  description: string;
  severity: 'High' | 'Medium' | 'Low';
  mitigation: string;
}

@Entity('growth_plans')
export class GrowthPlan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => Startup, (s) => s.growthPlan, { onDelete: 'CASCADE' })
  @JoinColumn()
  startup: Startup;

  @Column()
  startupId: string;

  @Column({ type: 'jsonb' })
  trajectory: TrajectoryYear[];

  @Column({ type: 'jsonb' })
  levers: GrowthLever[];

  @Column({ type: 'jsonb' })
  kpis: KpiGroup[];

  @Column({ type: 'jsonb' })
  phases: ScalingPhase[];

  @Column({ type: 'jsonb' })
  risks: RiskItem[];
}
