import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InvoicingController } from './invoicing.controller';
import { InvoicingService } from './invoicing.service';
import { Invoice, SalesOrder, Contact, AuditLog, User } from '@database/entities';

@Module({
  imports: [TypeOrmModule.forFeature([Invoice, SalesOrder, Contact, AuditLog, User])],
  controllers: [InvoicingController],
  providers: [InvoicingService],
  exports: [InvoicingService],
})
export class InvoicingModule {}
