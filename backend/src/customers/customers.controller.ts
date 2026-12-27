import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  HttpCode,
} from '@nestjs/common';

import { CustomersService } from './customers.service.js';
import {
  createCustomerSchema,
  customerIdSchema,
  updateCustomerSchema,
  type CreateCustomer,
  type UpdateCustomer,
} from './customers.schemas.js';
import type { Customer } from './custumers.interface.js';

@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Get()
  findAll(): Promise<Customer[]> {
    return this.customersService.findAll();
  }

  @Get(':id')
  findOne(
    @Param('id', { schema: customerIdSchema }) id: number,
  ): Promise<Customer> {
    return this.customersService.findOne(id);
  }

  @Post()
  create(
    @Body({ schema: createCustomerSchema }) data: CreateCustomer,
  ): Promise<Customer> {
    return this.customersService.create(data);
  }

  @Patch(':id')
  update(
    @Param('id', { schema: customerIdSchema }) id: number,
    @Body({ schema: updateCustomerSchema }) data: UpdateCustomer,
  ): Promise<Customer> {
    return this.customersService.update(id, data);
  }

  @Delete(':id')
  @HttpCode(204) // success, with no response body
  remove(@Param('id', { schema: customerIdSchema }) id: number): Promise<void> {
    return this.customersService.remove(id);
  }
}
