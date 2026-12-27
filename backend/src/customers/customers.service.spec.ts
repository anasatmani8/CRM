import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { QueryFailedError } from 'typeorm';
import { vi } from 'vitest';
import { CustomerEntity } from './customer.entity.js';
import { CustomersService } from './customers.service.js';

describe('CustomersService', () => {
  // A fake repository: unit tests check our logic without a database.
  const repository = { findOneBy: vi.fn(), update: vi.fn(), delete: vi.fn() };
  let service: CustomersService;

  const databaseError = (code: string) =>
    new QueryFailedError('UPDATE', [], Object.assign(new Error(), { code }));

  beforeEach(async () => {
    vi.resetAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        CustomersService,
        { provide: getRepositoryToken(CustomerEntity), useValue: repository },
      ],
    }).compile();

    service = module.get(CustomersService);
  });

  it('throws NotFoundException when no row matches', async () => {
    repository.findOneBy.mockResolvedValue(null);
    repository.update.mockResolvedValue({ affected: 0 });
    repository.delete.mockResolvedValue({ affected: 0 });

    await expect(service.findOne(1, 9)).rejects.toThrow(NotFoundException);
    await expect(service.update(1, 9, { phone: '12345' })).rejects.toThrow(
      NotFoundException,
    );
    await expect(service.remove(1, 9)).rejects.toThrow(NotFoundException);
  });

  it('turns a unique violation into ConflictException', async () => {
    repository.update.mockRejectedValue(databaseError('23505'));
    await expect(service.update(1, 1, { email: 'a@b.de' })).rejects.toThrow(
      ConflictException,
    );
  });

  it('does not hide other database errors', async () => {
    const error = databaseError('57P01');
    repository.update.mockRejectedValue(error);
    await expect(service.update(1, 1, { email: 'a@b.de' })).rejects.toBe(error);
  });
});
