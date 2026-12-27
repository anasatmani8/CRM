import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomersModule } from '../customers/customers.module.js';
import { InteractionEntity } from './interaction.entity.js';
import { InteractionPolicy } from './interaction.policy.js';
import { InteractionsController } from './interactions.controller.js';
import { InteractionsService } from './interactions.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([InteractionEntity]), CustomersModule],
  controllers: [InteractionsController],
  providers: [InteractionsService, InteractionPolicy],
})
export class InteractionsModule {}
