import { existsSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { defineConfig } from 'vitest/config';

// Use the connection from .env, but always with a separate "<name>_test"
// database. Only DB_* is copied, so tests do not send telemetry.
const env: NodeJS.Dict<string> = {
  ...(existsSync('.env') ? parseEnv(readFileSync('.env', 'utf8')) : {}),
  ...process.env,
};
for (const key of ['DB_HOST', 'DB_PORT', 'DB_USER', 'DB_PASSWORD']) {
  if (env[key]) process.env[key] = env[key];
}
process.env.DB_NAME = `${env.DB_NAME ?? 'crm'}_test`;

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    globalSetup: './test/global-setup.ts',
    // The test files share one database, so they must not run at the same time
    fileParallelism: false,
  },
});
