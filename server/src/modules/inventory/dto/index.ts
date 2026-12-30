import { IsString, IsOptional, IsInt, IsUUID, IsNumber, IsDateString, IsEnum, IsArray } from 'class-validator';

export class CreateInventoryItemDto {
  @IsUUID()
  productId: string;

  @IsOptional()
  @IsString()
  variantSku?: string;

  @IsOptional()
  @IsString()
  batchLot?: string;

  @IsOptional()
  @IsString()
  warehouseLocation?: string;

  @IsInt()
  quantityOnHand: number;

  @IsOptional()
  @IsNumber()
  unitCost?: number;

  @IsOptional()
  @IsDateString()
  expiryDate?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateInventoryItemDto {
  @IsOptional()
  @IsString()
  warehouseLocation?: string;

  @IsOptional()
  @IsInt()
  quantityOnHand?: number;

  @IsOptional()
  @IsInt()
  quantityReserved?: number;

  @IsOptional()
  @IsDateString()
  lastCountDate?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsEnum(['ACTIVE', 'LOW_STOCK', 'OUT_OF_STOCK', 'DISCONTINUED'])
  status?: string;
}

export class InventoryItemResponseDto {
  id: string;
  productId: string;
  variantSku: string;
  batchLot: string;
  warehouseLocation: string;
  quantityOnHand: number;
  quantityReserved: number;
  quantityAvailable: number;
  quantityOnOrder: number;
  unitCost: number;
  expiryDate: Date;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

export class RecordMovementDto {
  @IsEnum(['PURCHASE', 'SALE', 'ADJUSTMENT', 'DAMAGE', 'RETURN', 'TRANSFER', 'WRITE_OFF'])
  type: string;

  @IsInt()
  quantity: number;

  @IsOptional()
  @IsNumber()
  unitPrice?: number;

  @IsOptional()
  @IsString()
  referenceNumber?: string;

  @IsOptional()
  @IsString()
  reason?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class InventoryMovementResponseDto {
  id: string;
  inventoryItemId: string;
  type: string;
  quantity: number;
  unitPrice: number;
  referenceNumber: string;
  reason: string;
  createdAt: Date;
}

export class StockCountDto {
  @IsInt()
  countedQuantity: number;

  @IsOptional()
  @IsString()
  discrepancyReason?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class LowStockAlertDto {
  productId: string;
  sku: string;
  name: string;
  currentQuantity: number;
  reorderLevel: number;
  reorderQuantity: number;
}

export class InventoryFilterDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(['ACTIVE', 'LOW_STOCK', 'OUT_OF_STOCK', 'DISCONTINUED'])
  status?: string;

  @IsOptional()
  @IsString()
  warehouseLocation?: string;

  @IsOptional()
  @IsInt()
  page?: number;

  @IsOptional()
  @IsInt()
  limit?: number;
}

export class InventorySummaryDto {
  totalItems: number;
  lowStockItems: number;
  outOfStockItems: number;
  totalValueOnHand: number;
  totalValueReserved: number;
}
