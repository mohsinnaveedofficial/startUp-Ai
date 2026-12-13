import { Startup } from 'src/modules/startup/entities/startup.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
} from 'typeorm';

interface NameOption {
  name: string;
  tagline: string;
}

interface BrandApplication {
  title: string;
  description: string;
  imageUrl: string | null;
}

@Entity()
export class Brand {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => Startup, (s) => s.brand, { onDelete: 'CASCADE' })
  @JoinColumn()
  startup: Startup;

  @Column()
  startupId: string;

  @Column({ type: 'jsonb' })
  nameOptions: NameOption[];

  @Column({ nullable: true })
  selectedName?: string;

  @Column({ nullable: true, type: 'text' })
  logoLightUrl?: string;

  @Column({ nullable: true, type: 'text' })
  logoDarkUrl?: string;

  @Column()
  colorPrimary: string;

  @Column()
  colorSecondary: string;

  @Column()
  colorAccent: string;

  @Column()
  colorDark: string;

  @Column()
  colorLight: string;

  @Column('text', { array: true })
  voiceTags: string[];

  @Column()
  fontFamily: string;

  @Column({ type: 'jsonb' })
  applications: BrandApplication[];
}
