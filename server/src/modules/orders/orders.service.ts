import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SalesOrder, Contact, Quote, AuditLog, User } from '@database/entities';
import { CreateSalesOrderDto, UpdateSalesOrderDto, SalesOrderResponseDto, UpdateOrderStatusDto } from '../invoicing/dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(SalesOrder) private orderRepo: Repository<SalesOrder>,
    @InjectRepository(Contact) private contactRepo: Repository<Contact>,
    @InjectRepository(Quote) private quoteRepo: Repository<Quote>,
    @InjectRepository(AuditLog) private auditLogRepo: Repository<AuditLog>,
    @InjectRepository(User) private userRepo: Repository<User>,
  ) {}

  async create(organizationId: string, userId: string, createOrderDto: CreateSalesOrderDto): Promise<SalesOrderResponseDto> {
    // Verify contact exists
    const contact = await this.contactRepo.findOne({
      where: { id: createOrderDto.contactId, organizationId },
    });

    if (!contact) {
      throw new BadRequestException('Contact not found');
    }

    // Generate unique order number
    const orderNumber = await this.generateOrderNumber(organizationId);

    const order = this.orderRepo.create({
      organizationId,
      orderNumber,
      ...createOrderDto,
      createdById: userId,
    });

    const savedOrder = await this.orderRepo.save(order);

    // Audit log
    await this.auditLogRepo.save({
      organizationId,
      userId,
      entityType: 'SalesOrder',
      entityId: savedOrder.id,
      action: 'CREATE',
      newValues: {
        orderNumber: savedOrder.orderNumber,
        totalAmount: savedOrder.totalAmount,
        status: savedOrder.status,
      },
    });

    return this.toResponseDto(savedOrder);
  }

  async findAll(
    organizationId: string,
    page: number = 1,
    limit: number = 20,
    status?: string,
  ): Promise<{ data: SalesOrderResponseDto[]; total: number }> {
    const skip = (Math.max(page, 1) - 1) * Math.min(limit, 100);
    const take = Math.min(limit, 100);

    const query = this.orderRepo.createQueryBuilder('order').where('order.organizationId = :organizationId', { organizationId });

    if (status) {
      query.andWhere('order.status = :status', { status });
    }

    const [orders, total] = await query
      .orderBy('order.createdAt', 'DESC')
      .skip(skip)
      .take(take)
      .getManyAndCount();

    return {
      data: orders.map((order) => this.toResponseDto(order)),
      total,
    };
  }

  async findById(organizationId: string, orderId: string): Promise<SalesOrderResponseDto> {
    const order = await this.orderRepo.findOne({
      where: { id: orderId, organizationId },
      relations: ['contact', 'quote'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return this.toResponseDto(order);
  }

  async update(organizationId: string, orderId: string, userId: string, updateOrderDto: UpdateSalesOrderDto): Promise<SalesOrderResponseDto> {
    const order = await this.orderRepo.findOne({
      where: { id: orderId, organizationId },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const oldValues = { ...order };
    Object.assign(order, updateOrderDto);
    const updatedOrder = await this.orderRepo.save(order);

    // Audit log
    await this.auditLogRepo.save({
      organizationId,
      userId,
      entityType: 'SalesOrder',
      entityId: orderId,
      action: 'UPDATE',
      oldValues,
      newValues: updateOrderDto,
    });

    return this.toResponseDto(updatedOrder);
  }

  async updateStatus(
    organizationId: string,
    orderId: string,
    userId: string,
    updateStatusDto: UpdateOrderStatusDto,
  ): Promise<SalesOrderResponseDto> {
    const order = await this.orderRepo.findOne({
      where: { id: orderId, organizationId },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const oldStatus = order.status;
    order.status = updateStatusDto.status;

    if (updateStatusDto.shippedDate) {
      order.shippedDate = new Date(updateStatusDto.shippedDate);
    }

    if (updateStatusDto.deliveredDate) {
      order.deliveredDate = new Date(updateStatusDto.deliveredDate);
    }

    if (updateStatusDto.trackingNumber) {
      order.trackingNumber = updateStatusDto.trackingNumber;
    }

    const updatedOrder = await this.orderRepo.save(order);

    // Audit log
    await this.auditLogRepo.save({
      organizationId,
      userId,
      entityType: 'SalesOrder',
      entityId: orderId,
      action: 'UPDATE_STATUS',
      oldValues: { status: oldStatus },
      newValues: { status: updateStatusDto.status },
    });

    return this.toResponseDto(updatedOrder);
  }

  async delete(organizationId: string, orderId: string, userId: string): Promise<void> {
    const order = await this.orderRepo.findOne({
      where: { id: orderId, organizationId },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    await this.orderRepo.remove(order);

    // Audit log
    await this.auditLogRepo.save({
      organizationId,
      userId,
      entityType: 'SalesOrder',
      entityId: orderId,
      action: 'DELETE',
      oldValues: {
        orderNumber: order.orderNumber,
        totalAmount: order.totalAmount,
      },
    });
  }

  async convertQuoteToOrder(
    organizationId: string,
    quoteId: string,
    userId: string,
  ): Promise<SalesOrderResponseDto> {
    const quote = await this.quoteRepo.findOne({
      where: { id: quoteId, organizationId },
    });

    if (!quote) {
      throw new NotFoundException('Quote not found');
    }

    const orderNumber = await this.generateOrderNumber(organizationId);

    const order = this.orderRepo.create({
      organizationId,
      orderNumber,
      quoteId,
      contactId: quote.contactId,
      description: quote.description,
      subtotal: quote.subtotal,
      taxRate: quote.taxRate,
      taxAmount: quote.taxAmount,
      discountAmount: quote.discountAmount,
      totalAmount: quote.totalAmount,
      currency: quote.currency,
      orderDate: new Date(),
      lineItems: quote.lineItems,
      createdById: userId,
    });

    const savedOrder = await this.orderRepo.save(order);

    // Update quote status
    quote.status = 'ACCEPTED';
    await this.quoteRepo.save(quote);

    // Audit log
    await this.auditLogRepo.save({
      organizationId,
      userId,
      entityType: 'SalesOrder',
      entityId: savedOrder.id,
      action: 'CREATE_FROM_QUOTE',
      newValues: {
        orderNumber: savedOrder.orderNumber,
        quoteId,
      },
    });

    return this.toResponseDto(savedOrder);
  }

  async getOrdersByContact(organizationId: string, contactId: string): Promise<SalesOrderResponseDto[]> {
    const orders = await this.orderRepo.find({
      where: { organizationId, contactId },
      order: { createdAt: 'DESC' },
    });

    return orders.map((order) => this.toResponseDto(order));
  }

  private async generateOrderNumber(organizationId: string): Promise<string> {
    const count = await this.orderRepo.count({ where: { organizationId } });
    const timestamp = Date.now().toString().slice(-6);
    return `ORD-${timestamp}-${String(count + 1).padStart(4, '0')}`;
  }

  private toResponseDto(order: SalesOrder): SalesOrderResponseDto {
    return {
      id: order.id,
      orderNumber: order.orderNumber,
      contactId: order.contactId,
      status: order.status,
      totalAmount: order.totalAmount,
      currency: order.currency || 'USD',
      orderDate: order.orderDate,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    };
  }
}
