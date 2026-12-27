import { DataSource } from 'typeorm';
import { getDatabaseOptions } from './database.options.js';

// The TypeORM command line runs outside NestJS, so it needs its own DataSource.
export default new DataSource({
  ...getDatabaseOptions(),
  migrationsRun: false,
});
