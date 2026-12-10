import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class Title {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 120 })
  title: string;

  @Column({ type: 'varchar', length: 20 })
  category: string;

  @Column({ type: 'varchar', length: 50 })
  genre: string;

  @Column({ type: 'real', nullable: true })
  rating: number | null;

  @Column({ type: 'varchar', length: 30, default: 'planned' })
  status: string;
}

