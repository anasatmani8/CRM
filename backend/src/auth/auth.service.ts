import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PasswordHasher, SignInService } from '@nestjs/authentication';
import type { User } from '../users/user.interface.js';
import { UsersService } from '../users/users.service.js';
import type { SignIn } from './auth.schemas.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly passwordHasher: PasswordHasher,
    private readonly signInService: SignInService,
  ) {}

  async signIn({ email, password }: SignIn): Promise<User> {
    const credentials = await this.users.findCredentials(email);

    // Always verify, even for an unknown email. Returning early would answer
    // faster and so reveal which emails have an account.
    const valid = await this.passwordHasher.verify(
      password,
      credentials?.passwordHash,
    );
    const user =
      valid && credentials ? await this.users.findById(credentials.id) : null;

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Creates the session and sets the cookie on the response
    await this.signInService.signIn(String(user.id), { method: 'password' });
    return user;
  }

  async signOut(): Promise<void> {
    await this.signInService.signOut();
  }
}
