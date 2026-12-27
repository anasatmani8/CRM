import {
  type INestApplication,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import { FRONTEND_ORIGIN } from './app.constants.js';

// Shared by main.ts and the e2e tests, so tests exercise the real configuration.
export function configureApp(app: INestApplication): void {
  // All API routes will start with /api
  app.setGlobalPrefix('api');

  // Allow requests from our React frontend
  app.enableCors({
    origin: FRONTEND_ORIGIN,
    credentials: true, // let the browser send the session cookie
  });

  // Refuse writes sent by pages of other websites (CSRF)
  app.enableCsrfProtection({ trustedOrigins: [FRONTEND_ORIGIN] });

  // Validates every parameter that declares a schema, e.g. @Body({ schema })
  app.useGlobalPipes(new StandardSchemaValidationPipe());
}
