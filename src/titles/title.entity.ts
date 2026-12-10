import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class Title {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 120 })
  title: string;

  @Column({ length: 20 })
  category: string;

  @Column({ length: 50 })
  genre: string;

  @Column({ type: 'real', nullable: true })
  rating: number | null;

  @Column({ length: 30, default: 'planned' })
  status: string;
}
