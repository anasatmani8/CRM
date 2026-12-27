import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, type Repository } from 'typeorm';
import { CustomerEntity } from './customer.entity.js';
import type { CreateCustomer, UpdateCustomer } from './customers.schemas.js';
import type { Customer } from './custumers.interface.js';

const UNIQUE_VIOLATION = '23505'; // PostgreSQL error code

@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(CustomerEntity)
    private readonly customers: Repository<CustomerEntity>,
  ) {}

  findAll(): Promise<Customer[]> {
    // Without ORDER BY, PostgreSQL may return rows in any order
    return this.customers.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number): Promise<Customer> {
    const customer = await this.customers.findOneBy({ id });

    if (!customer) {
      throw this.notFound(id);
    }

    return customer;
  }

  async create(data: CreateCustomer): Promise<Customer> {
    try {
      return await this.customers.save(this.customers.create(data));
    } catch (error) {
      throw this.translateError(error);
    }
  }

  async update(id: number, data: UpdateCustomer): Promise<Customer> {
    try {
      // One UPDATE statement. Loading the customer and calling save() could
      // re-insert it if someone else deleted it in between.
      const result = await this.customers.update({ id }, data);

      if (!result.affected) {
        throw this.notFound(id);
      }
    } catch (error) {
      throw this.translateError(error);
    }

    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const result = await this.customers.delete({ id });

    if (!result.affected) {
      throw this.notFound(id);
    }
  }

  private notFound(id: number): NotFoundException {
    return new NotFoundException(`Customer with ID ${id} not found`);
  }

  // Turns a duplicate email into a 409; any other error is passed on unchanged.
  private translateError(error: unknown): unknown {
    if (
      error instanceof QueryFailedError &&
      (error.driverError as { code?: string }).code === UNIQUE_VIOLATION
    ) {
      return new ConflictException('A customer with this email already exists');
    }
    return error;
  }
}
