import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { TitlesModule } from './titles/titles.module.js';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: 'watchlist.sqlite',
      autoLoadEntities: true,
      synchronize: true,
    }),
    TitlesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
