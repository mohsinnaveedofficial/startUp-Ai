import { Competitor } from 'src/modules/competitor/entities/competitor.entity';
import { Persona } from 'src/modules/persona/entities/persona.entity';
import { Startup } from 'src/modules/startup/entities/startup.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class Validation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => Startup, (s) => s.validationReport, { onDelete: 'CASCADE' })
  @JoinColumn()
  startup: Startup;

  @Column()
  startupId: string;

  @Column('float')
  score: number;

  @Column()
  grade: string;

  @Column()
  verdictLabel: string;

  @Column()
  marketSize: string;

  @Column('float')
  growthRate: number;

  @Column()
  targetCustomers: string;

  @OneToMany(() => Persona, (p) => p.report, { cascade: true })
  personas: Persona[];

  @OneToMany(() => Competitor, (c) => c.report, { cascade: true })
  competitors: Competitor[];

  @UpdateDateColumn()
  updateAt: Date;

  @CreateDateColumn()
  createdAt: Date;
}
