import { Controller, Get, Post, Put, Delete, Body, Param, Query, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { InvoicingService } from './invoicing.service';
import { CreateInvoiceDto, UpdateInvoiceDto, InvoiceResponseDto, RecordPaymentDto, InvoiceFilterDto, SalesAnalyticsDto } from './dto';
import { UseJwtAuth } from '@common/decorators/auth.decorator';

@Controller('api/invoices')
@ApiTags('Invoicing')
@ApiBearerAuth()
export class InvoicingController {
  constructor(private invoicingService: InvoicingService) {}

  @Post()
  @UseJwtAuth()
  @ApiOperation({ summary: 'Create a new invoice' })
  @ApiResponse({ status: 201, description: 'Invoice created successfully', type: InvoiceResponseDto })
  @HttpCode(HttpStatus.CREATED)
  async create(@Request() req: any, @Body() createInvoiceDto: CreateInvoiceDto): Promise<InvoiceResponseDto> {
    return this.invoicingService.create(req.user.organizationId, req.user.id, createInvoiceDto);
  }

  @Get()
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get all invoices with filtering and pagination' })
  @ApiResponse({ status: 200, description: 'Invoices retrieved successfully' })
  async findAll(
    @Request() req: any,
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('contactId') contactId?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ): Promise<{ data: InvoiceResponseDto[]; total: number }> {
    const filterDto: InvoiceFilterDto = {
      search,
      status,
      contactId,
      page,
      limit,
    };

    return this.invoicingService.findAll(req.user.organizationId, filterDto);
  }

  @Get('analytics/sales')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get sales analytics' })
  @ApiResponse({ status: 200, description: 'Sales analytics retrieved successfully' })
  async getSalesAnalytics(@Request() req: any): Promise<SalesAnalyticsDto> {
    return this.invoicingService.getSalesAnalytics(req.user.organizationId);
  }

  @Get('overdue')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get overdue invoices' })
  @ApiResponse({ status: 200, description: 'Overdue invoices retrieved successfully' })
  async getOverdueInvoices(@Request() req: any): Promise<InvoiceResponseDto[]> {
    return this.invoicingService.getOverdueInvoices(req.user.organizationId);
  }

  @Get(':id')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get a single invoice by ID' })
  @ApiResponse({ status: 200, description: 'Invoice retrieved successfully', type: InvoiceResponseDto })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  async findById(@Request() req: any, @Param('id') id: string): Promise<InvoiceResponseDto> {
    return this.invoicingService.findById(req.user.organizationId, id);
  }

  @Put(':id')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Update an invoice' })
  @ApiResponse({ status: 200, description: 'Invoice updated successfully', type: InvoiceResponseDto })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  async update(@Request() req: any, @Param('id') id: string, @Body() updateInvoiceDto: UpdateInvoiceDto): Promise<InvoiceResponseDto> {
    return this.invoicingService.update(req.user.organizationId, id, req.user.id, updateInvoiceDto);
  }

  @Post(':id/payment')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Record payment for invoice' })
  @ApiResponse({ status: 200, description: 'Payment recorded successfully', type: InvoiceResponseDto })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  async recordPayment(
    @Request() req: any,
    @Param('id') id: string,
    @Body() recordPaymentDto: RecordPaymentDto,
  ): Promise<InvoiceResponseDto> {
    return this.invoicingService.recordPayment(req.user.organizationId, id, req.user.id, recordPaymentDto);
  }

  @Post(':id/send')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Send invoice to customer' })
  @ApiResponse({ status: 200, description: 'Invoice sent successfully', type: InvoiceResponseDto })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  async sendInvoice(@Request() req: any, @Param('id') id: string): Promise<InvoiceResponseDto> {
    return this.invoicingService.sendInvoice(req.user.organizationId, id, req.user.id);
  }

  @Post('order/:orderId/create-from-order')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Create invoice from order' })
  @ApiResponse({ status: 201, description: 'Invoice created from order', type: InvoiceResponseDto })
  @ApiResponse({ status: 404, description: 'Order not found' })
  @HttpCode(HttpStatus.CREATED)
  async createFromOrder(@Request() req: any, @Param('orderId') orderId: string): Promise<InvoiceResponseDto> {
    return this.invoicingService.createInvoiceFromOrder(req.user.organizationId, orderId, req.user.id);
  }

  @Delete(':id')
  @UseJwtAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete an invoice' })
  @ApiResponse({ status: 204, description: 'Invoice deleted successfully' })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  async delete(@Request() req: any, @Param('id') id: string): Promise<void> {
    return this.invoicingService.delete(req.user.organizationId, id, req.user.id);
  }
}
