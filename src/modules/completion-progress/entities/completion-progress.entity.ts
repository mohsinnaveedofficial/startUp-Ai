import { Startup } from 'src/modules/startup/entities/startup.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
} from 'typeorm';

@Entity('completion_progress')
export class CompletionProgress {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => Startup, (s) => s.progress, { onDelete: 'CASCADE' })
  @JoinColumn()
  startup: Startup;

  @Column()
  startupId: string;

  @Column({ default: 0 }) ideaValidation: number;
  @Column({ default: 0 }) businessPlan: number;
  @Column({ default: 0 }) brandDesign: number;
  @Column({ default: 0 }) financialsPlan: number;
  //   @Column({ default: 0 }) webStructure: number;
  @Column({ default: 0 }) marketingStrategy: number;
  @Column({ default: 0 }) launchRoadmap: number;
  @Column({ default: 0 }) growthPlan: number;
}
