import {
  Controller,
  Get,
  Render,
  Param,
  ParseIntPipe,
  NotFoundException,
} from '@nestjs/common';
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
  async index() {
    const titles = await this.titlesService.findAll();

    return {
      titles,
      stats: await this.titlesService.stats(),
      posterUrls: await this.postersService.getForTitles(titles),
    };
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
