import 'dotenv/config';
import 'tsconfig-paths/register';
import { DataSource } from 'typeorm';
import { join } from 'path';

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '54325', 10),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  synchronize: false,
  logging: true,
  entities: [join(__dirname, 'src/modules/**/*.entity.{ts,js}')],
  migrations: [join(__dirname, 'src/migrations/**/*.{ts,js}')],
});
