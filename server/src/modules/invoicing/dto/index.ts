import { IsString, IsOptional, IsUUID, IsDateString, IsNumber, IsArray, IsEnum, IsObject, IsInt } from 'class-validator';

// QUOTE DTOs
export class CreateQuoteDto {
  @IsOptional()
  @IsUUID()
  opportunityId?: string;

  @IsUUID()
  contactId: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsNumber()
  subtotal: number;

  @IsOptional()
  @IsNumber()
  taxRate?: number;

  @IsNumber()
  taxAmount: number;

  @IsOptional()
  @IsNumber()
  discountAmount?: number;

  @IsNumber()
  totalAmount: number;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsDateString()
  quoteDate: string;

  @IsDateString()
  expiryDate: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  terms?: string;

  @IsArray()
  lineItems: any[];
}

export class UpdateQuoteDto {
  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  subtotal?: number;

  @IsOptional()
  @IsNumber()
  taxRate?: number;

  @IsOptional()
  @IsNumber()
  taxAmount?: number;

  @IsOptional()
  @IsNumber()
  discountAmount?: number;

  @IsOptional()
  @IsNumber()
  totalAmount?: number;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsArray()
  lineItems?: any[];
}

export class QuoteResponseDto {
  id: string;
  quoteNumber: string;
  opportunityId: string;
  contactId: string;
  status: string;
  totalAmount: number;
  currency: string;
  quoteDate: Date;
  expiryDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

// SALES ORDER DTOs
export class CreateSalesOrderDto {
  @IsOptional()
  @IsUUID()
  quoteId?: string;

  @IsUUID()
  contactId: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsNumber()
  subtotal: number;

  @IsOptional()
  @IsNumber()
  taxRate?: number;

  @IsNumber()
  taxAmount: number;

  @IsOptional()
  @IsNumber()
  discountAmount?: number;

  @IsNumber()
  totalAmount: number;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsDateString()
  orderDate: string;

  @IsOptional()
  @IsDateString()
  requiredDate?: string;

  @IsOptional()
  @IsString()
  shippingMethod?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsArray()
  lineItems: any[];
}

export class UpdateSalesOrderDto {
  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(['DRAFT', 'PENDING', 'CONFIRMED', 'MANUFACTURING', 'SHIPPED', 'DELIVERED', 'CANCELLED'])
  status?: string;

  @IsOptional()
  @IsNumber()
  subtotal?: number;

  @IsOptional()
  @IsNumber()
  taxRate?: number;

  @IsOptional()
  @IsNumber()
  taxAmount?: number;

  @IsOptional()
  @IsNumber()
  discountAmount?: number;

  @IsOptional()
  @IsNumber()
  totalAmount?: number;

  @IsOptional()
  @IsString()
  shippingMethod?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsArray()
  lineItems?: any[];
}

export class SalesOrderResponseDto {
  id: string;
  orderNumber: string;
  contactId: string;
  status: string;
  totalAmount: number;
  currency: string;
  orderDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

export class UpdateOrderStatusDto {
  @IsEnum(['DRAFT', 'PENDING', 'CONFIRMED', 'MANUFACTURING', 'SHIPPED', 'DELIVERED', 'CANCELLED'])
  status: string;

  @IsOptional()
  @IsDateString()
  shippedDate?: string;

  @IsOptional()
  @IsDateString()
  deliveredDate?: string;

  @IsOptional()
  @IsString()
  trackingNumber?: string;
}

// INVOICE DTOs
export class CreateInvoiceDto {
  @IsOptional()
  @IsUUID()
  orderId?: string;

  @IsUUID()
  contactId: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsNumber()
  subtotal: number;

  @IsOptional()
  @IsNumber()
  taxRate?: number;

  @IsNumber()
  taxAmount: number;

  @IsOptional()
  @IsNumber()
  discountAmount?: number;

  @IsNumber()
  totalAmount: number;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsDateString()
  invoiceDate: string;

  @IsDateString()
  dueDate: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  terms?: string;

  @IsArray()
  lineItems: any[];
}

export class UpdateInvoiceDto {
  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  subtotal?: number;

  @IsOptional()
  @IsNumber()
  taxRate?: number;

  @IsOptional()
  @IsNumber()
  taxAmount?: number;

  @IsOptional()
  @IsNumber()
  discountAmount?: number;

  @IsOptional()
  @IsNumber()
  totalAmount?: number;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsArray()
  lineItems?: any[];
}

export class InvoiceResponseDto {
  id: string;
  invoiceNumber: string;
  contactId: string;
  status: string;
  totalAmount: number;
  amountPaid: number;
  amountDue: number;
  currency: string;
  invoiceDate: Date;
  dueDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

export class RecordPaymentDto {
  @IsNumber()
  amount: number;

  @IsOptional()
  @IsString()
  paymentMethod?: string;

  @IsOptional()
  @IsString()
  reference?: string;

  @IsOptional()
  @IsDateString()
  paidDate?: string;
}

export class InvoiceFilterDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(['DRAFT', 'SENT', 'VIEWED', 'PARTIAL', 'PAID', 'OVERDUE', 'CANCELLED'])
  status?: string;

  @IsOptional()
  @IsUUID()
  contactId?: string;

  @IsOptional()
  @IsInt()
  page?: number;

  @IsOptional()
  @IsInt()
  limit?: number;
}

export class SalesAnalyticsDto {
  totalRevenue: number;
  totalOrders: number;
  totalInvoices: number;
  totalPaid: number;
  totalOutstanding: number;
  averageOrderValue: number;
}

