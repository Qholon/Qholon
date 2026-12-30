import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { SalesOrder, Contact, Quote, AuditLog, User } from '@database/entities';

@Module({
  imports: [TypeOrmModule.forFeature([SalesOrder, Contact, Quote, AuditLog, User])],
  controllers: [OrdersController],
  providers: [OrdersService],
  exports: [OrdersService],
})
export class OrdersModule {}
