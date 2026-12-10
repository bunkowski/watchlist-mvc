import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Title } from './title.entity.js';
import { TitlePoster } from './title-poster.entity.js';
import { TitlesController } from './titles.controller.js';
import { TitlesApiController } from './titles-api.controller.js';
import { TitlesService } from './titles.service.js';
import { PostersService } from './posters.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Title, TitlePoster])],
  controllers: [TitlesController, TitlesApiController],
  providers: [TitlesService, PostersService],
})
export class TitlesModule {}
