import {
  type INestApplication,
  StandardSchemaValidationPipe,
} from '@nestjs/common';

// Shared by main.ts and the e2e tests, so tests exercise the real configuration.
export function configureApp(app: INestApplication): void {
  // All API routes will start with /api
  app.setGlobalPrefix('api');

  // Allow requests from our React frontend
  app.enableCors({
    origin: 'http://localhost:5173',
  });

  // Validates every parameter that declares a schema, e.g. @Body({ schema })
  app.useGlobalPipes(new StandardSchemaValidationPipe());
}
