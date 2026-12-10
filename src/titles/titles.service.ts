import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Title } from './title.entity.js';

@Injectable()
export class TitlesService implements OnModuleInit {
  constructor(
    @InjectRepository(Title)
    private readonly titles: Repository<Title>,
  ) {}

  async onModuleInit() {
    if ((await this.titles.count()) > 0) return;

    await this.titles.save([
      { title: 'Interstellar', category: 'movie', genre: 'Sci-Fi', rating: 9.5, status: 'watched' },
      { title: 'Breaking Bad', category: 'series', genre: 'Crime', rating: 10, status: 'watched' },
      { title: 'The Dark Knight', category: 'movie', genre: 'Action', rating: 9.5, status: 'watched' },
      { title: 'True Detective', category: 'series', genre: 'Crime', rating: 9, status: 'watched' },
      { title: 'Fight Club', category: 'movie', genre: 'Thriller', rating: 9, status: 'watched' },
      { title: 'Prisoners', category: 'movie', genre: 'Thriller', rating: 8.5, status: 'watched' },
      { title: 'Dark', category: 'series', genre: 'Sci-Fi', rating: null, status: 'watching' },
      { title: 'The Sopranos', category: 'series', genre: 'Crime', rating: null, status: 'planned' },
      { title: 'Dune: Part Two', category: 'movie', genre: 'Sci-Fi', rating: 9, status: 'watched' },
      { title: 'Severance', category: 'series', genre: 'Thriller', rating: null, status: 'watching' },
      { title: 'The Prestige', category: 'movie', genre: 'Drama', rating: null, status: 'planned' },
      { title: 'Better Call Saul', category: 'series', genre: 'Crime', rating: 9, status: 'watched' },
    ]);
  }

  findAll(): Promise<Title[]> {
    return this.titles.find({ order: { id: 'ASC' } });
  }

  findOne(id: number): Promise<Title | null> {
    return this.titles.findOneBy({ id });
  }

  async stats() {
    const titles = await this.findAll();
    const watched = titles.filter(t => t.status === 'watched').length;
    const rated = titles.filter(t => t.rating !== null);

    return {
      total: titles.length,
      movies: titles.filter(t => t.category === 'movie').length,
      series: titles.filter(t => t.category === 'series').length,
      watched,
      watching: titles.filter(t => t.status === 'watching').length,
      planned: titles.filter(t => t.status === 'planned').length,
      average: rated.length
        ? Math.round(rated.reduce((sum, t) => sum + t.rating!, 0) / rated.length * 100) / 100
        : null,
      progress: titles.length
        ? Math.round(watched / titles.length * 100)
        : 0,
    };
  }
}
