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

  validateInput(input: Record<string, unknown>) {
    const read = (value: unknown) =>
      typeof value === 'string' || typeof value === 'number'
        ? String(value).trim()
        : '';

    const values = {
      title: read(input.title),
      category: read(input.category),
      genre: read(input.genre),
      rating: read(input.rating),
      status: read(input.status),
      posterUrl: read(input.posterUrl),
    };

    const errors: Record<string, string> = {};

    if (values.title.length < 2 || values.title.length > 120) {
      errors.title = 'Tytul musi miec od 2 do 120 znakow.';
    }

    if (!['movie', 'series'].includes(values.category)) {
      errors.category = 'Wybierz film lub serial.';
    }

    if (values.genre.length < 2 || values.genre.length > 50) {
      errors.genre = 'Podaj poprawny gatunek.';
    }

    const rating = values.rating === ''
      ? null
      : Number(values.rating);

    if (rating !== null &&
        (!Number.isFinite(rating) || rating < 1 || rating > 10)) {
      errors.rating = 'Ocena musi wynosic od 1 do 10.';
    }

    if (!['planned', 'watching', 'watched'].includes(values.status)) {
      errors.status = 'Wybierz poprawny status.';
    }

    if (values.posterUrl) {
      try {
        const url = new URL(values.posterUrl);

        if (url.protocol !== 'https:' ||
            url.username || url.password ||
            values.posterUrl.length > 2048) {
          throw new Error();
        }
      } catch {
        errors.posterUrl = 'Podaj poprawny adres HTTPS obrazka.';
      }
    }

    return {
      values,
      errors,
      valid: Object.keys(errors).length === 0,
      posterUrl: values.posterUrl || null,
      data: {
        title: values.title,
        category: values.category,
        genre: values.genre,
        rating,
        status: values.status,
      },
    };
  }

  async create(data: Pick<Title, 'title' | 'category' | 'genre' | 'rating' | 'status'>) {
    return this.titles.save(this.titles.create(data));
  }

  async update(id: number, data: Pick<Title, 'title' | 'category' | 'genre' | 'rating' | 'status'>) {
    const item = await this.findOne(id);

    if (!item) {
      return null;
    }

    Object.assign(item, data);
    return this.titles.save(item);
  }

  async remove(id: number) {
    const result = await this.titles.delete(id);
    return (result.affected ?? 0) > 0;
  }

  async search(query: string, category: string, status: string) {
    const items = await this.findAll();
    const text = query.trim().toLowerCase();

    return items.filter(item =>
      (!text || item.title.toLowerCase().includes(text)) &&
      (!category || item.category === category) &&
      (!status || item.status === status)
    );
  }
}
