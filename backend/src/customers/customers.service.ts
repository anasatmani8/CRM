import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import {
  FOREIGN_KEY_VIOLATION,
  isDatabaseError,
  UNIQUE_VIOLATION,
} from '../database/database.errors.js';
import { CustomerEntity } from './customer.entity.js';
import type { CreateCustomer, UpdateCustomer } from './customers.schemas.js';
import type { Customer } from './custumers.interface.js';

// Every method takes the organization of the signed-in user and puts it in the
// query. Another organization's customer is therefore simply "not found".
@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(CustomerEntity)
    private readonly customers: Repository<CustomerEntity>,
  ) {}

  async findAll(organizationId: number): Promise<Customer[]> {
    // Without ORDER BY, PostgreSQL may return rows in any order
    const customers = await this.customers.find({
      where: { organizationId },
      order: { id: 'ASC' },
    });
    return customers.map(toCustomer);
  }

  async findOne(organizationId: number, id: number): Promise<Customer> {
    const customer = await this.customers.findOneBy({ id, organizationId });

    if (!customer) {
      throw this.notFound(id);
    }

    return toCustomer(customer);
  }

  async create(
    organizationId: number,
    data: CreateCustomer,
  ): Promise<Customer> {
    try {
      const customer = await this.customers.save(
        this.customers.create({ ...data, organizationId }),
      );
      return toCustomer(customer);
    } catch (error) {
      throw this.translateError(error);
    }
  }

  async update(
    organizationId: number,
    id: number,
    data: UpdateCustomer,
  ): Promise<Customer> {
    try {
      // One UPDATE statement. Loading the customer and calling save() could
      // re-insert it if someone else deleted it in between.
      const result = await this.customers.update({ id, organizationId }, data);

      if (!result.affected) {
        throw this.notFound(id);
      }
    } catch (error) {
      throw this.translateError(error);
    }

    return this.findOne(organizationId, id);
  }

  async remove(organizationId: number, id: number): Promise<void> {
    try {
      const result = await this.customers.delete({ id, organizationId });

      if (!result.affected) {
        throw this.notFound(id);
      }
    } catch (error) {
      if (isDatabaseError(error, FOREIGN_KEY_VIOLATION)) {
        throw new ConflictException(
          'This customer has an interaction history and cannot be deleted',
        );
      }
      throw error;
    }
  }

  private notFound(id: number): NotFoundException {
    return new NotFoundException(`Customer with ID ${id} not found`);
  }

  // Turns a duplicate email into a 409; any other error is passed on unchanged.
  private translateError(error: unknown): unknown {
    if (isDatabaseError(error, UNIQUE_VIOLATION)) {
      return new ConflictException('A customer with this email already exists');
    }
    return error;
  }
}

// Only the public fields: organizationId is internal
function toCustomer(entity: CustomerEntity): Customer {
  const { id, firstName, lastName, email, phone } = entity;
  return { id, firstName, lastName, email, phone };
}
