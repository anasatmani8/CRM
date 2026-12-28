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
import type { User } from '../users/user.interface.js';
import { CustomerStageChangeEntity } from './customer-stage-change.entity.js';
import { CustomerEntity } from './customer.entity.js';
import type { CreateCustomer, UpdateCustomer } from './customers.schemas.js';
import type { Customer, StageChange } from './custumers.interface.js';

// Every method takes the organization of the signed-in user and puts it in the
// query. Another organization's customer is therefore simply "not found".
@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(CustomerEntity)
    private readonly customers: Repository<CustomerEntity>,
    @InjectRepository(CustomerStageChangeEntity)
    private readonly stageChanges: Repository<CustomerStageChangeEntity>,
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

  // The customer and the log entry are written in one transaction, so the
  // timeline can never miss a stage change. Locking the row makes a second,
  // simultaneous update wait, so it logs the right "from" stage.
  async update(
    { id: userId, organizationId }: User,
    id: number,
    data: UpdateCustomer,
  ): Promise<Customer> {
    try {
      return await this.customers.manager.transaction(async (manager) => {
        const customer = await manager.findOne(CustomerEntity, {
          where: { id, organizationId },
          lock: { mode: 'pessimistic_write' },
        });

        if (!customer) {
          throw this.notFound(id);
        }

        if (data.stage && data.stage !== customer.stage) {
          await manager.insert(CustomerStageChangeEntity, {
            organizationId,
            customerId: id,
            changedById: userId,
            fromStage: customer.stage,
            toStage: data.stage,
          });
        }
        await manager.update(CustomerEntity, { id, organizationId }, data);
        return toCustomer(Object.assign(customer, data));
      });
    } catch (error) {
      throw this.translateError(error);
    }
  }

  // Newest first
  async findStageChanges(
    organizationId: number,
    customerId: number,
  ): Promise<StageChange[]> {
    await this.findOne(organizationId, customerId); // 404 if there is none

    const changes = await this.stageChanges.find({
      where: { organizationId, customerId },
      relations: { changedBy: true },
      order: { changedAt: 'DESC', id: 'DESC' },
    });
    return changes.map(({ id, fromStage, toStage, changedAt, changedBy }) => ({
      id,
      fromStage,
      toStage,
      changedAt,
      changedBy: changedBy.name,
    }));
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
  const { id, firstName, lastName, email, phone, stage } = entity;
  return { id, firstName, lastName, email, phone, stage };
}
