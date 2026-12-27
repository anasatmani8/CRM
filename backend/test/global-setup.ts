import { Client } from 'pg';

// Creates the separate test database once, so tests never touch real data.
export default async function setup(): Promise<void> {
  const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;
  const client = new Client({
    host: DB_HOST,
    port: Number(DB_PORT),
    user: DB_USER,
    password: DB_PASSWORD,
    database: 'postgres',
  });

  await client.connect();
  try {
    const { rowCount } = await client.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [DB_NAME],
    );
    if (!rowCount) {
      await client.query(
        `CREATE DATABASE ${client.escapeIdentifier(DB_NAME ?? '')}`,
      );
    }
  } finally {
    await client.end();
  }
}
