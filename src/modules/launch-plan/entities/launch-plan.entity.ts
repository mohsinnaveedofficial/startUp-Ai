import { Startup } from 'src/modules/startup/entities/startup.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
} from 'typeorm';

export interface ChecklistItem {
  id: string;
  task: string;
  category: string;
  completed: boolean;
}

export interface ScheduleItem {
  time: string;
  task: string;
  owner: string;
}

export interface RoadmapWeek {
  week: number;
  title: string;
  goals: string[];
  successMetrics: string[];
}

@Entity()
export class LaunchPlan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => Startup, (s) => s.launchPlan, {
    onDelete: 'CASCADE',
  })
  @JoinColumn()
  startup: Startup;

  @Column()
  startupId: string;

  @Column({ type: 'date' })
  recommendedDate: string;

  @Column('text')
  rationale: string;

  @Column()
  daysUntilLaunch: number;

  @Column({ type: 'jsonb' })
  checklist: ChecklistItem[];

  @Column({ type: 'jsonb' })
  daySchedule: ScheduleItem[];

  @Column({ type: 'jsonb' })
  roadmap: RoadmapWeek[];
}
