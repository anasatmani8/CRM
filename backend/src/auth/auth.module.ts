import { Module } from '@nestjs/common';
import { AuthenticationModule } from '@nestjs/authentication';
import { FRONTEND_ORIGIN } from '../app.constants.js';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { SessionAuth } from './session-auth.provider.js';

@Module({
  imports: [
    // Registers a global guard: every route needs a signed-in user unless it
    // is marked @Public(), so a forgotten check fails closed, not open.
    AuthenticationModule.forRoot({
      session: { trustedOrigins: [FRONTEND_ORIGIN] },
    }),
    UsersModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, SessionAuth],
})
export class AuthModule {}
