import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { customerIdSchema } from '../customers/customers.schemas.js';
import type { User } from '../users/user.interface.js';
import type { Interaction } from './interaction.interface.js';
import { InteractionPolicy } from './interaction.policy.js';
import {
  createInteractionSchema,
  type CreateInteraction,
} from './interactions.schemas.js';
import { InteractionsService } from './interactions.service.js';

// Nested under the customer, because an interaction never exists without one
@Controller('customers/:customerId/interactions')
export class InteractionsController {
  constructor(private readonly interactionsService: InteractionsService) {}

  @Get()
  @Can(InteractionPolicy, 'view')
  findAll(
    @CurrentUser('organizationId') organizationId: number,
    @Param('customerId', { schema: customerIdSchema }) customerId: number,
  ): Promise<Interaction[]> {
    return this.interactionsService.findAll(organizationId, customerId);
  }

  @Post()
  @Can(InteractionPolicy, 'create')
  create(
    @CurrentUser() user: User,
    @Param('customerId', { schema: customerIdSchema }) customerId: number,
    @Body({ schema: createInteractionSchema }) data: CreateInteraction,
  ): Promise<Interaction> {
    return this.interactionsService.create(user, customerId, data);
  }
}
