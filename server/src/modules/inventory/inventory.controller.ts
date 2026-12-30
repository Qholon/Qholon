import { Controller, Get, Post, Put, Body, Param, Query, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { InventoryService } from './inventory.service';
import {
  CreateInventoryItemDto,
  UpdateInventoryItemDto,
  InventoryItemResponseDto,
  RecordMovementDto,
  InventoryMovementResponseDto,
  StockCountDto,
  LowStockAlertDto,
  InventoryFilterDto,
  InventorySummaryDto,
} from './dto';
import { UseJwtAuth } from '@common/decorators/auth.decorator';

@Controller('api/inventory')
@ApiTags('Inventory')
@ApiBearerAuth()
export class InventoryController {
  constructor(private inventoryService: InventoryService) {}

  @Post('items')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Create a new inventory item' })
  @ApiResponse({ status: 201, description: 'Inventory item created', type: InventoryItemResponseDto })
  @HttpCode(HttpStatus.CREATED)
  async createItem(@Request() req: any, @Body() createItemDto: CreateInventoryItemDto): Promise<InventoryItemResponseDto> {
    return this.inventoryService.createItem(req.user.organizationId, req.user.id, createItemDto);
  }

  @Get('items')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get all inventory items' })
  @ApiResponse({ status: 200, description: 'Inventory items retrieved' })
  async findAll(
    @Request() req: any,
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('warehouseLocation') warehouseLocation?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ): Promise<{ data: InventoryItemResponseDto[]; total: number }> {
    const filterDto: InventoryFilterDto = {
      search,
      status,
      warehouseLocation,
      page,
      limit,
    };

    return this.inventoryService.findAll(req.user.organizationId, filterDto);
  }

  @Get('items/:id')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get inventory item by ID' })
  @ApiResponse({ status: 200, description: 'Inventory item retrieved', type: InventoryItemResponseDto })
  @ApiResponse({ status: 404, description: 'Inventory item not found' })
  async findById(@Request() req: any, @Param('id') id: string): Promise<InventoryItemResponseDto> {
    return this.inventoryService.findById(req.user.organizationId, id);
  }

  @Put('items/:id')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Update inventory item' })
  @ApiResponse({ status: 200, description: 'Inventory item updated', type: InventoryItemResponseDto })
  @ApiResponse({ status: 404, description: 'Inventory item not found' })
  async updateItem(
    @Request() req: any,
    @Param('id') id: string,
    @Body() updateItemDto: UpdateInventoryItemDto,
  ): Promise<InventoryItemResponseDto> {
    return this.inventoryService.updateItem(req.user.organizationId, id, req.user.id, updateItemDto);
  }

  @Post('items/:id/movements')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Record inventory movement' })
  @ApiResponse({ status: 201, description: 'Movement recorded', type: InventoryMovementResponseDto })
  @ApiResponse({ status: 404, description: 'Inventory item not found' })
  @HttpCode(HttpStatus.CREATED)
  async recordMovement(
    @Request() req: any,
    @Param('id') id: string,
    @Body() recordMovementDto: RecordMovementDto,
  ): Promise<InventoryMovementResponseDto> {
    return this.inventoryService.recordMovement(req.user.organizationId, id, req.user.id, recordMovementDto);
  }

  @Post('items/:id/stock-count')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Perform stock count' })
  @ApiResponse({ status: 200, description: 'Stock count completed', type: InventoryItemResponseDto })
  @ApiResponse({ status: 404, description: 'Inventory item not found' })
  async performStockCount(
    @Request() req: any,
    @Param('id') id: string,
    @Body() stockCountDto: StockCountDto,
  ): Promise<InventoryItemResponseDto> {
    return this.inventoryService.performStockCount(req.user.organizationId, id, req.user.id, stockCountDto);
  }

  @Get('movements/:itemId')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get inventory movement history' })
  @ApiResponse({ status: 200, description: 'Movement history retrieved' })
  async getMovementHistory(
    @Request() req: any,
    @Param('itemId') itemId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ): Promise<{ data: InventoryMovementResponseDto[]; total: number }> {
    return this.inventoryService.getMovementHistory(req.user.organizationId, itemId, page, limit);
  }

  @Get('alerts/low-stock')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get low stock alerts' })
  @ApiResponse({ status: 200, description: 'Low stock alerts retrieved' })
  async getLowStockAlerts(@Request() req: any): Promise<LowStockAlertDto[]> {
    return this.inventoryService.getLowStockAlerts(req.user.organizationId);
  }

  @Get('summary')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get inventory summary' })
  @ApiResponse({ status: 200, description: 'Inventory summary retrieved' })
  async getSummary(@Request() req: any): Promise<InventorySummaryDto> {
    return this.inventoryService.getInventorySummary(req.user.organizationId);
  }
}
