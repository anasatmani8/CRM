import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomerEntity } from './customer.entity.js';
import { CustomerPolicy } from './customer.policy.js';
import { CustomersController } from './customers.controller.js';
import { CustomersService } from './customers.service.js';

@Module({
  // Makes Repository<CustomerEntity> injectable in this module
  imports: [TypeOrmModule.forFeature([CustomerEntity])],
  controllers: [CustomersController],
  providers: [CustomersService, CustomerPolicy],
  // The interactions module checks through it who a customer belongs to
  exports: [CustomersService],
})
export class CustomersModule {}
