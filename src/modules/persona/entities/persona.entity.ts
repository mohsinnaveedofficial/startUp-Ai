import { Validation } from 'src/modules/validation/entities/validation.entity';
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';

@Entity()
export class Persona {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Validation, (r) => r.personas, { onDelete: 'CASCADE' })
  report: Validation;

  @Column()
  reportId: string;

  @Column()
  name: string;

  @Column()
  ageRange: string;

  @Column()
  incomeRange: string;

  @Column('text', { array: true })
  traits: string[];

  @Column({ type: 'text', nullable: true })
  painPoint: string;
}
