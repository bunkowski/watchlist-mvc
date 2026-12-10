import {
  Controller, Get, Post, Put, Delete,
  Body, Param, ParseIntPipe, HttpCode,
  NotFoundException, BadRequestException,
} from '@nestjs/common';
import { TitlesService } from './titles.service.js';
import { PostersService } from './posters.service.js';

@Controller('api/titles')
export class TitlesApiController {
  constructor(
    private readonly titlesService: TitlesService,
    private readonly postersService: PostersService,
  ) {}

  @Get()
  async findAll() {
    const items = await this.titlesService.findAll();
    const posters = await this.postersService.getForTitles(items);

    return items.map(item => ({
      ...item,
      posterUrl: posters[item.id],
    }));
  }

  @Get('stats')
  async stats() {
    return this.titlesService.stats();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const item = await this.titlesService.findOne(id);

    if (!item) {
      throw new NotFoundException('Title not found');
    }

    return {
      ...item,
      posterUrl: await this.postersService.getForTitle(item),
    };
  }

  @Post()
  async create(@Body() body: Record<string, unknown>) {
    const result = this.titlesService.validateInput(body ?? {});

    if (!result.valid) {
      throw new BadRequestException(result.errors);
    }

    const item = await this.titlesService.create(result.data);
    await this.postersService.saveFor(item.id, result.posterUrl);

    return { ...item, posterUrl: result.posterUrl };
  }

  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: Record<string, unknown>,
  ) {
    if (!(await this.titlesService.findOne(id))) {
      throw new NotFoundException('Title not found');
    }

    const result = this.titlesService.validateInput(body ?? {});

    if (!result.valid) {
      throw new BadRequestException(result.errors);
    }

    const item = await this.titlesService.update(id, result.data);

    if (!item) {
      throw new NotFoundException('Title not found');
    }

    await this.postersService.saveFor(id, result.posterUrl);

    return { ...item, posterUrl: result.posterUrl };
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', ParseIntPipe) id: number) {
    if (!(await this.titlesService.remove(id))) {
      throw new NotFoundException('Title not found');
    }
  }
}
