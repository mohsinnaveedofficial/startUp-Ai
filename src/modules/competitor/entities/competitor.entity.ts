import { Validation } from 'src/modules/validation/entities/validation.entity';
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';

export enum ThreatLevel {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
}

@Entity()
export class Competitor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Validation, (r) => r.competitors, {
    onDelete: 'CASCADE',
  })
  report: Validation;

  @Column()
  reportId: string;

  @Column()
  name: string;

  @Column('float')
  marketShare: number;

  @Column('text')
  strengths: string;

  @Column('text')
  weaknesses: string;

  @Column({ type: 'enum', enum: ThreatLevel })
  threatLevel: ThreatLevel;
}
