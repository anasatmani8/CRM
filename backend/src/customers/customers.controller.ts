import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { CustomerPolicy } from './customer.policy.js';
import {
  createCustomerSchema,
  customerIdSchema,
  updateCustomerSchema,
  type CreateCustomer,
  type UpdateCustomer,
} from './customers.schemas.js';
import { CustomersService } from './customers.service.js';
import type { User } from '../users/user.interface.js';
import type { Customer, StageChange } from './custumers.interface.js';

// The organization always comes from the signed-in user, never from the URL or
// body, where the client could put any value.
@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Get()
  @Can(CustomerPolicy, 'view')
  findAll(
    @CurrentUser('organizationId') organizationId: number,
  ): Promise<Customer[]> {
    return this.customersService.findAll(organizationId);
  }

  @Get(':id')
  @Can(CustomerPolicy, 'view')
  findOne(
    @CurrentUser('organizationId') organizationId: number,
    @Param('id', { schema: customerIdSchema }) id: number,
  ): Promise<Customer> {
    return this.customersService.findOne(organizationId, id);
  }

  @Get(':id/stage-changes')
  @Can(CustomerPolicy, 'view')
  findStageChanges(
    @CurrentUser('organizationId') organizationId: number,
    @Param('id', { schema: customerIdSchema }) id: number,
  ): Promise<StageChange[]> {
    return this.customersService.findStageChanges(organizationId, id);
  }

  @Post()
  @Can(CustomerPolicy, 'create')
  create(
    @CurrentUser('organizationId') organizationId: number,
    @Body({ schema: createCustomerSchema }) data: CreateCustomer,
  ): Promise<Customer> {
    return this.customersService.create(organizationId, data);
  }

  @Patch(':id')
  @Can(CustomerPolicy, 'update')
  update(
    @CurrentUser() user: User,
    @Param('id', { schema: customerIdSchema }) id: number,
    @Body({ schema: updateCustomerSchema }) data: UpdateCustomer,
  ): Promise<Customer> {
    return this.customersService.update(user, id, data);
  }

  @Delete(':id')
  @Can(CustomerPolicy, 'delete')
  @HttpCode(204) // success, with no response body
  remove(
    @CurrentUser('organizationId') organizationId: number,
    @Param('id', { schema: customerIdSchema }) id: number,
  ): Promise<void> {
    return this.customersService.remove(organizationId, id);
  }
}
