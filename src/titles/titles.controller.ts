import {
  Controller, Get, Post, Render, Param, Body, Query,
  Res, ParseIntPipe, NotFoundException,
} from '@nestjs/common';
import type { Response } from 'express';
import { TitlesService } from './titles.service.js';
import { PostersService } from './posters.service.js';

@Controller('titles')
export class TitlesController {
  constructor(
    private readonly titlesService: TitlesService,
    private readonly postersService: PostersService,
  ) {}

  @Get()
  @Render('titles/index')
  async index(
    @Query('q') q: string,
    @Query('category') category: string,
    @Query('status') status: string,
  ) {
    q = typeof q === 'string' ? q : '';
    category = typeof category === 'string' ? category : '';
    status = typeof status === 'string' ? status : '';
    const titles = await this.titlesService.search(q, category, status);

    return {
      titles,
      stats: await this.titlesService.stats(),
      posterUrls: await this.postersService.getForTitles(titles), filters: { q, category, status },
    };
  }

  @Get('new')
  @Render('titles/form')
  newForm() {
    return {
      pageTitle: 'Dodaj produkcje',
      action: '/titles',
      values: {
        title: '', category: 'movie', genre: '',
        rating: '', status: 'planned', posterUrl: '',
      },
      errors: {},
    };
  }

  @Post()
  async create(
    @Body() body: Record<string, unknown>,
    @Res() res: Response,
  ) {
    const result = this.titlesService.validateInput(body ?? {});

    if (!result.valid) {
      return res.status(400).render('titles/form', {
        pageTitle: 'Dodaj produkcje',
        action: '/titles',
        values: result.values,
        errors: result.errors,
      });
    }

    const item = await this.titlesService.create(result.data);
    await this.postersService.saveFor(item.id, result.posterUrl);

    return res.redirect(303, '/titles/' + item.id);
  }

  @Get(':id/edit')
  @Render('titles/form')
  async editForm(@Param('id', ParseIntPipe) id: number) {
    const item = await this.titlesService.findOne(id);

    if (!item) {
      throw new NotFoundException('Title not found');
    }

    return {
      pageTitle: 'Edytuj produkcje',
      action: '/titles/' + id + '/edit',
      values: {
        ...item,
        rating: item.rating ?? '',
        posterUrl: await this.postersService.getForTitle(item) ?? '',
      },
      errors: {},
    };
  }

  @Post(':id/edit')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: Record<string, unknown>,
    @Res() res: Response,
  ) {
    if (!(await this.titlesService.findOne(id))) {
      throw new NotFoundException('Title not found');
    }

    const result = this.titlesService.validateInput(body ?? {});

    if (!result.valid) {
      return res.status(400).render('titles/form', {
        pageTitle: 'Edytuj produkcje',
        action: '/titles/' + id + '/edit',
        values: result.values,
        errors: result.errors,
      });
    }

    const item = await this.titlesService.update(id, result.data);

    if (!item) {
      throw new NotFoundException('Title not found');
    }

    await this.postersService.saveFor(id, result.posterUrl);

    return res.redirect(303, '/titles/' + id);
  }

  @Post(':id/delete')
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Res() res: Response,
  ) {
    if (!(await this.titlesService.remove(id))) {
      throw new NotFoundException('Title not found');
    }

    return res.redirect(303, '/titles');
  }

  @Get(':id')
  @Render('titles/show')
  async show(@Param('id', ParseIntPipe) id: number) {
    const item = await this.titlesService.findOne(id);

    if (!item) {
      throw new NotFoundException('Title not found');
    }

    return {
      item,
      posterUrl: await this.postersService.getForTitle(item),
    };
  }
}

