import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Title } from './title.entity.js';
import { TitlePoster } from './title-poster.entity.js';

const defaults: Record<string, string> = {
  'movie:Interstellar': 'gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
  'series:Breaking Bad': '3xnWaLQjelJDDF7LT1WBo6f4BRe.jpg',
  'movie:The Dark Knight': 'qJ2tW6WMUDux911r6m7haRef0WH.jpg',
  'series:True Detective': 'cuV2O5ZyDLHSOWzg3nLVljp1ubw.jpg',
  'movie:Fight Club': 'pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg',
  'movie:Prisoners': 'uhviyknTT5cEQXbn6vWIqfM4vGm.jpg',
  'series:Dark': 'apbrbWs8M9lyOpJYU5WXrpFbk1Z.jpg',
  'series:The Sopranos': 'rTc7ZXdroqjkKivFPvCPX0Ru7uw.jpg',
  'movie:Dune: Part Two': '1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
  'series:Severance': 'pPHpeI2X1qEd1CS1SeyrdhZ4qnT.jpg',
  'movie:The Prestige': 'bdN3gXuIZYaJP7ftKK2sU0nPtEA.jpg',
  'series:Better Call Saul': 'fC2HDm5t0kHl7mTm7jxMR31b7by.jpg',
};

@Injectable()
export class PostersService {
  constructor(
    @InjectRepository(TitlePoster)
    private readonly posters: Repository<TitlePoster>,
  ) {}

  private defaultFor(item: Title): string | null {
    const file = defaults[`${item.category}:${item.title}`];

    return file
      ? `https://image.tmdb.org/t/p/w500/${file}`
      : null;
  }

  async getForTitles(items: Title[]) {
    const saved = await this.posters.find();
    const byId = new Map(saved.map(p => [p.titleId, p.url] as const));

    return Object.fromEntries(
      items.map(item => [
        item.id,
        byId.has(item.id)
          ? byId.get(item.id)
          : this.defaultFor(item),
      ]),
    );
  }

  async getForTitle(item: Title): Promise<string | null> {
    const saved = await this.posters.findOneBy({ titleId: item.id });
    return saved ? saved.url : this.defaultFor(item);
  }

  async saveFor(titleId: number, url: string | null) {
    await this.posters.save({ titleId, url });
  }
}
