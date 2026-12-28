import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { QueryFailedError } from 'typeorm';
import { vi } from 'vitest';
import type { User } from '../users/user.interface.js';
import { CustomerStageChangeEntity } from './customer-stage-change.entity.js';
import { CustomerEntity } from './customer.entity.js';
import { CustomersService } from './customers.service.js';

describe('CustomersService', () => {
  // A fake repository: unit tests check our logic without a database.
  const manager = { findOne: vi.fn(), update: vi.fn(), insert: vi.fn() };
  const repository = {
    findOneBy: vi.fn(),
    delete: vi.fn(),
    // Runs the callback right away, as a real transaction would
    manager: {
      transaction: (run: (m: typeof manager) => unknown) => run(manager),
    },
  };
  const user = { id: 7, organizationId: 1 } as User;
  let service: CustomersService;

  const databaseError = (code: string) =>
    new QueryFailedError('UPDATE', [], Object.assign(new Error(), { code }));

  beforeEach(async () => {
    vi.resetAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        CustomersService,
        { provide: getRepositoryToken(CustomerEntity), useValue: repository },
        {
          provide: getRepositoryToken(CustomerStageChangeEntity),
          useValue: {},
        },
      ],
    }).compile();

    service = module.get(CustomersService);
  });

  it('throws NotFoundException when no row matches', async () => {
    repository.findOneBy.mockResolvedValue(null);
    manager.findOne.mockResolvedValue(null);
    repository.delete.mockResolvedValue({ affected: 0 });

    await expect(service.findOne(1, 9)).rejects.toThrow(NotFoundException);
    await expect(service.update(user, 9, { phone: '12345' })).rejects.toThrow(
      NotFoundException,
    );
    await expect(service.remove(1, 9)).rejects.toThrow(NotFoundException);
  });

  it('logs a stage change only when the stage really changes', async () => {
    manager.findOne.mockResolvedValue({ id: 1, stage: 'lead' });

    await service.update(user, 1, { stage: 'lead', phone: '12345' });
    expect(manager.insert).not.toHaveBeenCalled();

    await service.update(user, 1, { stage: 'won' });
    expect(manager.insert).toHaveBeenCalledExactlyOnceWith(
      CustomerStageChangeEntity,
      {
        organizationId: 1,
        customerId: 1,
        changedById: 7,
        fromStage: 'lead',
        toStage: 'won',
      },
    );
  });

  it('turns a unique violation into ConflictException', async () => {
    manager.findOne.mockResolvedValue({ id: 1, stage: 'lead' });
    manager.update.mockRejectedValue(databaseError('23505'));
    await expect(service.update(user, 1, { email: 'a@b.de' })).rejects.toThrow(
      ConflictException,
    );
  });

  it('does not hide other database errors', async () => {
    const error = databaseError('57P01');
    manager.findOne.mockResolvedValue({ id: 1, stage: 'lead' });
    manager.update.mockRejectedValue(error);
    await expect(service.update(user, 1, { email: 'a@b.de' })).rejects.toBe(
      error,
    );
  });
});
