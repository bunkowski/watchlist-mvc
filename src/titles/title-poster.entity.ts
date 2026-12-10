import { Entity, PrimaryColumn, Column, OneToOne, JoinColumn } from 'typeorm';
import { Title } from './title.entity.js';

@Entity()
export class TitlePoster {
  @PrimaryColumn({ type: 'integer' })
  titleId: number;

  @Column({ type: 'varchar', length: 2048, nullable: true })
  url: string | null;

  @OneToOne(() => Title, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'titleId' })
  production: Title;
}
