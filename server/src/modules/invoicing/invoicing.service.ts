import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Invoice, SalesOrder, Contact, AuditLog, User } from '@database/entities';
import {
  CreateInvoiceDto,
  UpdateInvoiceDto,
  InvoiceResponseDto,
  RecordPaymentDto,
  InvoiceFilterDto,
  SalesAnalyticsDto,
} from './dto';

@Injectable()
export class InvoicingService {
  constructor(
    @InjectRepository(Invoice) private invoiceRepo: Repository<Invoice>,
    @InjectRepository(SalesOrder) private orderRepo: Repository<SalesOrder>,
    @InjectRepository(Contact) private contactRepo: Repository<Contact>,
    @InjectRepository(AuditLog) private auditLogRepo: Repository<AuditLog>,
    @InjectRepository(User) private userRepo: Repository<User>,
  ) {}

  async create(organizationId: string, userId: string, createInvoiceDto: CreateInvoiceDto): Promise<InvoiceResponseDto> {
    // Verify contact exists
    const contact = await this.contactRepo.findOne({
      where: { id: createInvoiceDto.contactId, organizationId },
    });

    if (!contact) {
      throw new BadRequestException('Contact not found');
    }

    // Generate unique invoice number
    const invoiceNumber = await this.generateInvoiceNumber(organizationId);

    const invoice = this.invoiceRepo.create({
      organizationId,
      invoiceNumber,
      ...createInvoiceDto,
      amountDue: createInvoiceDto.totalAmount,
      createdById: userId,
    });

    const savedInvoice = await this.invoiceRepo.save(invoice);

    // Audit log
    await this.auditLogRepo.save({
      organizationId,
      userId,
      entityType: 'Invoice',
      entityId: savedInvoice.id,
      action: 'CREATE',
      newValues: {
        invoiceNumber: savedInvoice.invoiceNumber,
        totalAmount: savedInvoice.totalAmount,
        status: savedInvoice.status,
      },
    });

    return this.toResponseDto(savedInvoice);
  }

  async findAll(organizationId: string, filterDto: InvoiceFilterDto): Promise<{ data: InvoiceResponseDto[]; total: number }> {
    const page = Math.max(filterDto.page || 1, 1);
    const limit = Math.min(filterDto.limit || 20, 100);
    const skip = (page - 1) * limit;

    const query = this.invoiceRepo.createQueryBuilder('invoice').where('invoice.organizationId = :organizationId', { organizationId });

    if (filterDto.search) {
      query.andWhere('invoice.invoiceNumber ILIKE :search OR invoice.description ILIKE :search', {
        search: `%${filterDto.search}%`,
      });
    }

    if (filterDto.status) {
      query.andWhere('invoice.status = :status', { status: filterDto.status });
    }

    if (filterDto.contactId) {
      query.andWhere('invoice.contactId = :contactId', { contactId: filterDto.contactId });
    }

    const [invoices, total] = await query
      .orderBy('invoice.createdAt', 'DESC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      data: invoices.map((invoice) => this.toResponseDto(invoice)),
      total,
    };
  }

  async findById(organizationId: string, invoiceId: string): Promise<InvoiceResponseDto> {
    const invoice = await this.invoiceRepo.findOne({
      where: { id: invoiceId, organizationId },
      relations: ['contact', 'order'],
    });

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    return this.toResponseDto(invoice);
  }

  async update(organizationId: string, invoiceId: string, userId: string, updateInvoiceDto: UpdateInvoiceDto): Promise<InvoiceResponseDto> {
    const invoice = await this.invoiceRepo.findOne({
      where: { id: invoiceId, organizationId },
    });

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    // Only allow updates if invoice is in draft status
    if (invoice.status !== 'DRAFT') {
      throw new BadRequestException('Only draft invoices can be updated');
    }

    const oldValues = { ...invoice };

    // Merge updated fields
    Object.assign(invoice, updateInvoiceDto);
    
    // Recalculate amountDue based on totalAmount
    if (updateInvoiceDto.totalAmount !== undefined) {
      invoice.amountDue = updateInvoiceDto.totalAmount - (invoice.amountPaid || 0);
    }
    const updatedInvoice = await this.invoiceRepo.save(invoice);

    // Audit log
    await this.auditLogRepo.save({
      organizationId,
      userId,
      entityType: 'Invoice',
      entityId: invoiceId,
      action: 'UPDATE',
      oldValues,
      newValues: updateInvoiceDto,
    });

    return this.toResponseDto(updatedInvoice);
  }

  async recordPayment(
    organizationId: string,
    invoiceId: string,
    userId: string,
    recordPaymentDto: RecordPaymentDto,
  ): Promise<InvoiceResponseDto> {
    const invoice = await this.invoiceRepo.findOne({
      where: { id: invoiceId, organizationId },
    });

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    if (recordPaymentDto.amount <= 0) {
      throw new BadRequestException('Payment amount must be greater than 0');
    }

    if (recordPaymentDto.amount > invoice.amountDue) {
      throw new BadRequestException('Payment amount exceeds amount due');
    }

    // Record payment
    const payment = {
      amount: recordPaymentDto.amount,
      paymentMethod: recordPaymentDto.paymentMethod || 'OTHER',
      reference: recordPaymentDto.reference,
      paidDate: recordPaymentDto.paidDate ? new Date(recordPaymentDto.paidDate) : new Date(),
    };

    const oldAmountPaid = invoice.amountPaid;
    invoice.amountPaid = (invoice.amountPaid || 0) + recordPaymentDto.amount;
    invoice.amountDue = invoice.totalAmount - invoice.amountPaid;

    // Update status based on payment
    if (invoice.amountPaid >= invoice.totalAmount) {
      invoice.status = 'PAID';
      invoice.paidDate = new Date();
    } else if (invoice.amountPaid > 0) {
      invoice.status = 'PARTIAL';
    }

    // Add payment to payments array
    if (!invoice.payments) {
      invoice.payments = [];
    }
    invoice.payments.push(payment);

    const updatedInvoice = await this.invoiceRepo.save(invoice);

    // Audit log
    await this.auditLogRepo.save({
      organizationId,
      userId,
      entityType: 'Invoice',
      entityId: invoiceId,
      action: 'RECORD_PAYMENT',
      oldValues: {
        amountPaid: oldAmountPaid,
        status: invoice.status === 'PAID' ? 'UNPAID' : invoice.status,
      },
      newValues: {
        amountPaid: updatedInvoice.amountPaid,
        status: updatedInvoice.status,
      },
    });

    return this.toResponseDto(updatedInvoice);
  }

  async sendInvoice(organizationId: string, invoiceId: string, userId: string): Promise<InvoiceResponseDto> {
    const invoice = await this.invoiceRepo.findOne({
      where: { id: invoiceId, organizationId },
    });

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    if (invoice.status === 'DRAFT') {
      invoice.status = 'SENT';
    }

    const updatedInvoice = await this.invoiceRepo.save(invoice);

    // Audit log
    await this.auditLogRepo.save({
      organizationId,
      userId,
      entityType: 'Invoice',
      entityId: invoiceId,
      action: 'SEND',
      newValues: { status: 'SENT' },
    });

    // TODO: Send email to customer

    return this.toResponseDto(updatedInvoice);
  }

  async delete(organizationId: string, invoiceId: string, userId: string): Promise<void> {
    const invoice = await this.invoiceRepo.findOne({
      where: { id: invoiceId, organizationId },
    });

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    if (invoice.status !== 'DRAFT') {
      throw new BadRequestException('Only draft invoices can be deleted');
    }

    await this.invoiceRepo.remove(invoice);

    // Audit log
    await this.auditLogRepo.save({
      organizationId,
      userId,
      entityType: 'Invoice',
      entityId: invoiceId,
      action: 'DELETE',
      oldValues: {
        invoiceNumber: invoice.invoiceNumber,
        totalAmount: invoice.totalAmount,
      },
    });
  }

  async getSalesAnalytics(organizationId: string): Promise<SalesAnalyticsDto> {
    const orders = await this.orderRepo.find({
      where: { organizationId },
    });

    const invoices = await this.invoiceRepo.find({
      where: { organizationId },
    });

    const totalRevenue = invoices.reduce((sum, inv) => sum + Number(inv.totalAmount), 0);
    const totalOrders = orders.length;
    const totalInvoices = invoices.length;
    const totalPaid = invoices.reduce((sum, inv) => sum + Number(inv.amountPaid || 0), 0);
    const totalOutstanding = invoices.reduce((sum, inv) => sum + Number(inv.amountDue || 0), 0);

    return {
      totalRevenue,
      totalOrders,
      totalInvoices,
      totalPaid,
      totalOutstanding,
      averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
    };
  }

  async getOverdueInvoices(organizationId: string): Promise<InvoiceResponseDto[]> {
    const now = new Date();
    const invoices = await this.invoiceRepo
      .createQueryBuilder('invoice')
      .where('invoice.organizationId = :organizationId', { organizationId })
      .andWhere('invoice.dueDate < :now', { now })
      .andWhere("invoice.status != 'PAID'")
      .orderBy('invoice.dueDate', 'ASC')
      .getMany();

    return invoices.map((inv) => this.toResponseDto(inv));
  }

  async createInvoiceFromOrder(organizationId: string, orderId: string, userId: string): Promise<InvoiceResponseDto> {
    const order = await this.orderRepo.findOne({
      where: { id: orderId, organizationId },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const invoiceNumber = await this.generateInvoiceNumber(organizationId);

    const invoice = this.invoiceRepo.create({
      organizationId,
      invoiceNumber,
      orderId,
      contactId: order.contactId,
      description: order.description,
      subtotal: order.subtotal,
      taxRate: order.taxRate,
      taxAmount: order.taxAmount,
      discountAmount: order.discountAmount,
      totalAmount: order.totalAmount,
      currency: order.currency,
      invoiceDate: new Date(),
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      lineItems: order.lineItems,
      amountDue: order.totalAmount,
      createdById: userId,
    });

    const savedInvoice = await this.invoiceRepo.save(invoice);

    // Audit log
    await this.auditLogRepo.save({
      organizationId,
      userId,
      entityType: 'Invoice',
      entityId: savedInvoice.id,
      action: 'CREATE_FROM_ORDER',
      newValues: {
        invoiceNumber: savedInvoice.invoiceNumber,
        orderId,
      },
    });

    return this.toResponseDto(savedInvoice);
  }

  private async generateInvoiceNumber(organizationId: string): Promise<string> {
    const count = await this.invoiceRepo.count({ where: { organizationId } });
    const timestamp = Date.now().toString().slice(-6);
    return `INV-${timestamp}-${String(count + 1).padStart(4, '0')}`;
  }

  private toResponseDto(invoice: Invoice): InvoiceResponseDto {
    return {
      id: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      contactId: invoice.contactId,
      status: invoice.status,
      totalAmount: invoice.totalAmount,
      amountPaid: invoice.amountPaid || 0,
      amountDue: invoice.amountDue || 0,
      currency: invoice.currency || 'USD',
      invoiceDate: invoice.invoiceDate,
      dueDate: invoice.dueDate,
      createdAt: invoice.createdAt,
      updatedAt: invoice.updatedAt,
    };
  }
}
