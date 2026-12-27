import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { CurrentUser, Public } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import type { User } from '../users/user.interface.js';
import { signInSchema, type SignIn } from './auth.schemas.js';
import { AuthService } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('sign-in')
  @HttpCode(200) // signs in, creates no resource, so not 201
  signIn(@Body({ schema: signInSchema }) data: SignIn): Promise<User> {
    return this.authService.signIn(data);
  }

  @Can.Anyone() // any signed-in user
  @Post('sign-out')
  @HttpCode(204)
  signOut(): Promise<void> {
    return this.authService.signOut();
  }

  @Can.Anyone()
  @Get('me')
  me(@CurrentUser() user: User): User {
    return user;
  }
}
