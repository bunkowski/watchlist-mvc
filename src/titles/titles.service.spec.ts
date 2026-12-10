import 'reflect-metadata';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { Test } from '@nestjs/testing';
import type { TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Title } from './title.entity.js';
import { TitlesService } from './titles.service.js';

describe('TitlesService', () => {
  let moduleRef: TestingModule;
  let service: TitlesService;

  const sample = {
    title: 'Inception',
    category: 'movie',
    genre: 'Sci-Fi',
    rating: 9.5,
    status: 'watched',
  };

  beforeEach(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'better-sqlite3',
          database: ':memory:',
          entities: [Title],
          synchronize: true,
        }),
        TypeOrmModule.forFeature([Title]),
      ],
      providers: [TitlesService],
    }).compile();

    service = moduleRef.get(TitlesService);
  });

  afterEach(async () => {
    await moduleRef?.close();
  });
  it('creates a production and reads it from database', async () => {
    const item = await service.create(sample);
    const saved = await service.findOne(item.id);

    expect(saved?.title).toBe('Inception');
    expect(saved?.rating).toBe(9.5);
  });

  it('rejects invalid rating', () => {
    const result = service.validateInput({
      ...sample,
      rating: 15,
    });

    expect(result.valid).toBe(false);
    expect(result.errors.rating).toBeDefined();
  });

  it('accepts a production without rating', () => {
    const result = service.validateInput({
      ...sample,
      rating: '',
    });

    expect(result.valid).toBe(true);
    expect(result.data.rating).toBeNull();
  });

  it('updates and deletes a production', async () => {
    const item = await service.create(sample);

    const updated = await service.update(item.id, {
      ...sample,
      rating: 10,
    });

    expect(updated?.rating).toBe(10);
    expect(await service.remove(item.id)).toBe(true);
    expect(await service.findOne(item.id)).toBeNull();
  });

  it('handles statistics for an empty collection', async () => {
    const stats = await service.stats();

    expect(stats.total).toBe(0);
    expect(stats.progress).toBe(0);
  });

  it('calculates collection statistics', async () => {
    await service.create(sample);

    const stats = await service.stats();

    expect(stats.total).toBe(1);
    expect(stats.movies).toBe(1);
    expect(stats.average).toBe(9.5);
    expect(stats.progress).toBe(100);
  });

  it('searches and filters productions', async () => {
    await service.create(sample);

    const result = await service.search(
      'inception', 'movie', 'watched',
    );

    expect(result).toHaveLength(1);
    expect(await service.search('unknown', '', ''))
      .toHaveLength(0);
  });
});

