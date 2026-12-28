import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomerStageChangeEntity } from './customer-stage-change.entity.js';
import { CustomerEntity } from './customer.entity.js';
import { CustomerPolicy } from './customer.policy.js';
import { CustomersController } from './customers.controller.js';
import { CustomersService } from './customers.service.js';

@Module({
  // Makes the repositories of these entities injectable in this module
  imports: [
    TypeOrmModule.forFeature([CustomerEntity, CustomerStageChangeEntity]),
  ],
  controllers: [CustomersController],
  providers: [CustomersService, CustomerPolicy],
  // The interactions module checks through it who a customer belongs to
  exports: [CustomersService],
})
export class CustomersModule {}
