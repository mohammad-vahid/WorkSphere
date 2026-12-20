import 'dotenv/config';

import { DataSource } from 'typeorm';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDirectory = dirname(fileURLToPath(import.meta.url));

export const AppDataSource = new DataSource({
  type: 'postgres',

  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,

  entities: [
    join(currentDirectory, '**', '*.entity{.ts,.js}'),
  ],

  migrations: [
    join(currentDirectory, 'migrations', '*{.ts,.js}'),
  ],

  synchronize: false,
  migrationsRun: false,
});