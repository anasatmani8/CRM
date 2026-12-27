import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  SessionCookieProvider,
  type SessionRecord,
} from '@nestjs/authentication';
import type { User } from '../users/user.interface.js';
import { UsersService } from '../users/users.service.js';

// Turns the session cookie of a request into the current user.
@Injectable()
export class SessionAuth extends SessionCookieProvider<User> {
  constructor(
    private readonly users: UsersService,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  // Runs on every request, so a deleted user or changed role applies at once
  validate(session: SessionRecord): Promise<User | null> {
    return this.users.findById(Number(session.userId));
  }
}
