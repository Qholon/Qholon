import { Controller, Get, Post, Put, Delete, Body, Param, Query, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CreateSalesOrderDto, UpdateSalesOrderDto, SalesOrderResponseDto, UpdateOrderStatusDto } from '../invoicing/dto';
import { UseJwtAuth } from '@common/decorators/auth.decorator';

@Controller('api/orders')
@ApiTags('Orders')
@ApiBearerAuth()
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @Post()
  @UseJwtAuth()
  @ApiOperation({ summary: 'Create a new sales order' })
  @ApiResponse({ status: 201, description: 'Order created successfully', type: SalesOrderResponseDto })
  @HttpCode(HttpStatus.CREATED)
  async create(@Request() req: any, @Body() createOrderDto: CreateSalesOrderDto): Promise<SalesOrderResponseDto> {
    return this.ordersService.create(req.user.organizationId, req.user.id, createOrderDto);
  }

  @Get()
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get all sales orders with pagination' })
  @ApiResponse({ status: 200, description: 'Orders retrieved successfully' })
  async findAll(
    @Request() req: any,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: string,
  ): Promise<{ data: SalesOrderResponseDto[]; total: number }> {
    return this.ordersService.findAll(req.user.organizationId, page, limit, status);
  }

  @Get('contact/:contactId')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get orders by contact' })
  @ApiResponse({ status: 200, description: 'Orders retrieved successfully' })
  async getByContact(@Request() req: any, @Param('contactId') contactId: string): Promise<SalesOrderResponseDto[]> {
    return this.ordersService.getOrdersByContact(req.user.organizationId, contactId);
  }

  @Get(':id')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get a single order by ID' })
  @ApiResponse({ status: 200, description: 'Order retrieved successfully', type: SalesOrderResponseDto })
  @ApiResponse({ status: 404, description: 'Order not found' })
  async findById(@Request() req: any, @Param('id') id: string): Promise<SalesOrderResponseDto> {
    return this.ordersService.findById(req.user.organizationId, id);
  }

  @Put(':id')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Update a sales order' })
  @ApiResponse({ status: 200, description: 'Order updated successfully', type: SalesOrderResponseDto })
  @ApiResponse({ status: 404, description: 'Order not found' })
  async update(@Request() req: any, @Param('id') id: string, @Body() updateOrderDto: UpdateSalesOrderDto): Promise<SalesOrderResponseDto> {
    return this.ordersService.update(req.user.organizationId, id, req.user.id, updateOrderDto);
  }

  @Put(':id/status')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Update order status' })
  @ApiResponse({ status: 200, description: 'Order status updated successfully', type: SalesOrderResponseDto })
  @ApiResponse({ status: 404, description: 'Order not found' })
  async updateStatus(
    @Request() req: any,
    @Param('id') id: string,
    @Body() updateStatusDto: UpdateOrderStatusDto,
  ): Promise<SalesOrderResponseDto> {
    return this.ordersService.updateStatus(req.user.organizationId, id, req.user.id, updateStatusDto);
  }

  @Post(':quoteId/convert-from-quote')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Convert quote to order' })
  @ApiResponse({ status: 201, description: 'Quote converted to order', type: SalesOrderResponseDto })
  @ApiResponse({ status: 404, description: 'Quote not found' })
  @HttpCode(HttpStatus.CREATED)
  async convertQuoteToOrder(@Request() req: any, @Param('quoteId') quoteId: string): Promise<SalesOrderResponseDto> {
    return this.ordersService.convertQuoteToOrder(req.user.organizationId, quoteId, req.user.id);
  }

  @Delete(':id')
  @UseJwtAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a sales order' })
  @ApiResponse({ status: 204, description: 'Order deleted successfully' })
  @ApiResponse({ status: 404, description: 'Order not found' })
  async delete(@Request() req: any, @Param('id') id: string): Promise<void> {
    return this.ordersService.delete(req.user.organizationId, id, req.user.id);
  }
}
