import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { UserEntity } from './user.entity.js';
import type { User } from './user.interface.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly users: Repository<UserEntity>,
  ) {}

  async findById(id: number): Promise<User | null> {
    const user = await this.users.findOne({
      where: { id },
      relations: { organization: true },
    });
    return user && toUser(user);
  }

  // The only place that reads the password hash
  async findCredentials(
    email: string,
  ): Promise<{ id: number; passwordHash: string } | null> {
    return this.users.findOne({
      where: { email },
      select: { id: true, passwordHash: true },
    });
  }
}

function toUser(entity: UserEntity): User {
  return {
    id: entity.id,
    name: entity.name,
    email: entity.email,
    role: entity.role,
    organizationId: entity.organizationId,
    organizationName: entity.organization.name,
  };
}
