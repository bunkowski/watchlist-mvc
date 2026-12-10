import { ConfigService } from '@nestjs/config';
import type { TypeOrmModuleOptions } from '@nestjs/typeorm';

export function databaseConfig(
  config: ConfigService,
): TypeOrmModuleOptions {
  const type = config.get<string>('DB_TYPE', 'sqlite');

  if (type === 'postgres') {
    return {
      type: 'postgres',
      host: config.get<string>('DB_HOST', '127.0.0.1'),
      port: Number(config.get<string>('DB_PORT', '5432')),
      username: config.get<string>('DB_USERNAME'),
      password: config.get<string>('DB_PASSWORD'),
      database: config.get<string>('DB_DATABASE'),
      autoLoadEntities: true,
      synchronize: true,
    };
  }

  if (type !== 'sqlite') {
    throw new Error('Unsupported DB_TYPE: ' + type);
  }

  return {
    type: 'better-sqlite3',
    database: 'watchlist.sqlite',
    autoLoadEntities: true,
    synchronize: true,
  };
}
