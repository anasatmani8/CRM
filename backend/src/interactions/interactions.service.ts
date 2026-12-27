import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { CustomersService } from '../customers/customers.service.js';
import {
  FOREIGN_KEY_VIOLATION,
  isDatabaseError,
} from '../database/database.errors.js';
import type { User } from '../users/user.interface.js';
import { InteractionEntity } from './interaction.entity.js';
import type { Interaction } from './interaction.interface.js';
import type { CreateInteraction } from './interactions.schemas.js';

@Injectable()
export class InteractionsService {
  constructor(
    @InjectRepository(InteractionEntity)
    private readonly interactions: Repository<InteractionEntity>,
    private readonly customersService: CustomersService,
  ) {}

  // Newest first
  async findAll(
    organizationId: number,
    customerId: number,
  ): Promise<Interaction[]> {
    // Answers 404 if this organization has no such customer. Without it, an
    // unknown customer would look like one with an empty history.
    await this.customersService.findOne(organizationId, customerId);

    const interactions = await this.interactions.find({
      where: { organizationId, customerId },
      relations: { createdBy: true },
      // The ID decides when two interactions have the same time
      order: { occurredAt: 'DESC', id: 'DESC' },
    });
    return interactions.map((interaction) =>
      toInteraction(interaction, interaction.createdBy.name),
    );
  }

  async create(
    user: User,
    customerId: number,
    data: CreateInteraction,
  ): Promise<Interaction> {
    const { organizationId } = user;
    await this.customersService.findOne(organizationId, customerId);

    try {
      const interaction = await this.interactions.save(
        this.interactions.create({
          type: data.type,
          description: data.description,
          occurredAt: data.occurredAt ?? new Date(),
          organizationId,
          customerId,
          createdById: user.id,
        }),
      );
      return toInteraction(interaction, user.name);
    } catch (error) {
      if (isDatabaseError(error, FOREIGN_KEY_VIOLATION)) {
        // Someone deleted the customer since the check above: this throws 404
        await this.customersService.findOne(organizationId, customerId);
      }
      throw error;
    }
  }
}

// Only the public fields: the organization and user IDs are internal
function toInteraction(
  entity: InteractionEntity,
  loggedBy: string,
): Interaction {
  const { id, type, description, occurredAt } = entity;
  return { id, type, description, occurredAt, loggedBy };
}
