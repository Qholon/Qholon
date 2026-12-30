import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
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
import { AuditLog, User } from '@database/entities';

// Temporary interfaces until entities are properly added
interface InventoryItem {
  id: string;
  organizationId: string;
  productId: string;
  variantSku?: string;
  batchLot?: string;
  warehouseLocation?: string;
  quantityOnHand: number;
  quantityReserved: number;
  quantityAvailable: number;
  quantityOnOrder: number;
  unitCost?: number;
  expiryDate?: Date;
  lastCountDate?: Date;
  lastMovedDate?: Date;
  status: string;
  notes?: string;
  updatedById?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface InventoryMovement {
  id: string;
  organizationId: string;
  inventoryItemId: string;
  type: string;
  quantity: number;
  unitPrice?: number;
  referenceNumber?: string;
  reason?: string;
  notes?: string;
  createdById?: string;
  createdAt: Date;
}

@Injectable()
export class InventoryService {
  private inventoryItems: Map<string, InventoryItem> = new Map();
  private movements: Map<string, InventoryMovement> = new Map();

  constructor(
    @InjectRepository(AuditLog) private auditLogRepo: Repository<AuditLog>,
    @InjectRepository(User) private userRepo: Repository<User>,
  ) {}

  async createItem(organizationId: string, userId: string, createItemDto: CreateInventoryItemDto): Promise<InventoryItemResponseDto> {
    const item: InventoryItem = {
      id: require('uuid').v4(),
      organizationId,
      productId: createItemDto.productId,
      variantSku: createItemDto.variantSku,
      batchLot: createItemDto.batchLot,
      warehouseLocation: createItemDto.warehouseLocation,
      quantityOnHand: createItemDto.quantityOnHand,
      quantityReserved: 0,
      quantityAvailable: createItemDto.quantityOnHand,
      quantityOnOrder: 0,
      unitCost: createItemDto.unitCost,
      expiryDate: createItemDto.expiryDate ? new Date(createItemDto.expiryDate) : undefined,
      lastCountDate: new Date(),
      lastMovedDate: new Date(),
      status: 'ACTIVE',
      notes: createItemDto.notes,
      updatedById: userId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.inventoryItems.set(item.id, item);

    // Audit log
    try {
      await this.auditLogRepo.save({
        organizationId,
        userId,
        entityType: 'InventoryItem',
        entityId: item.id,
        action: 'CREATE',
        newValues: {
          productId: item.productId,
          quantityOnHand: item.quantityOnHand,
        },
      });
    } catch (e) {
      // Silently fail
    }

    return this.itemToResponseDto(item);
  }

  async findAll(organizationId: string, filterDto: InventoryFilterDto): Promise<{ data: InventoryItemResponseDto[]; total: number }> {
    const page = Math.max(filterDto.page || 1, 1);
    const limit = Math.min(filterDto.limit || 20, 100);
    const skip = (page - 1) * limit;

    let items = Array.from(this.inventoryItems.values()).filter((i) => i.organizationId === organizationId);

    // Apply filters
    if (filterDto.search) {
      items = items.filter((i) => i.variantSku?.includes(filterDto.search) || i.batchLot?.includes(filterDto.search));
    }

    if (filterDto.status) {
      items = items.filter((i) => i.status === filterDto.status);
    }

    if (filterDto.warehouseLocation) {
      items = items.filter((i) => i.warehouseLocation === filterDto.warehouseLocation);
    }

    const total = items.length;
    const data = items.slice(skip, skip + limit).map((i) => this.itemToResponseDto(i));

    return { data, total };
  }

  async findById(organizationId: string, itemId: string): Promise<InventoryItemResponseDto> {
    const item = this.inventoryItems.get(itemId);

    if (!item || item.organizationId !== organizationId) {
      throw new NotFoundException('Inventory item not found');
    }

    return this.itemToResponseDto(item);
  }

  async updateItem(organizationId: string, itemId: string, userId: string, updateItemDto: UpdateInventoryItemDto): Promise<InventoryItemResponseDto> {
    const item = this.inventoryItems.get(itemId);

    if (!item || item.organizationId !== organizationId) {
      throw new NotFoundException('Inventory item not found');
    }

    const oldValues = { ...item };

    if (updateItemDto.quantityOnHand !== undefined) {
      item.quantityOnHand = updateItemDto.quantityOnHand;
    }

    if (updateItemDto.quantityReserved !== undefined) {
      item.quantityReserved = updateItemDto.quantityReserved;
    }

    item.quantityAvailable = item.quantityOnHand - item.quantityReserved;
    item.status = this.calculateStatus(item);
    item.lastMovedDate = new Date();
    item.updatedAt = new Date();
    item.updatedById = userId;

    this.inventoryItems.set(itemId, item);

    // Audit log
    try {
      await this.auditLogRepo.save({
        organizationId,
        userId,
        entityType: 'InventoryItem',
        entityId: itemId,
        action: 'UPDATE',
        oldValues: { quantityOnHand: oldValues.quantityOnHand },
        newValues: { quantityOnHand: item.quantityOnHand },
      });
    } catch (e) {
      // Silently fail
    }

    return this.itemToResponseDto(item);
  }

  async recordMovement(
    organizationId: string,
    itemId: string,
    userId: string,
    recordMovementDto: RecordMovementDto,
  ): Promise<InventoryMovementResponseDto> {
    const item = this.inventoryItems.get(itemId);

    if (!item || item.organizationId !== organizationId) {
      throw new NotFoundException('Inventory item not found');
    }

    // Update quantity based on movement type
    let quantityChange = recordMovementDto.quantity;
    if (['SALE', 'DAMAGE', 'WRITE_OFF'].includes(recordMovementDto.type)) {
      quantityChange = -recordMovementDto.quantity;
    }

    item.quantityOnHand += quantityChange;
    item.quantityAvailable = item.quantityOnHand - item.quantityReserved;
    item.lastMovedDate = new Date();
    item.status = this.calculateStatus(item);

    this.inventoryItems.set(itemId, item);

    // Record movement
    const movement: InventoryMovement = {
      id: require('uuid').v4(),
      organizationId,
      inventoryItemId: itemId,
      type: recordMovementDto.type,
      quantity: recordMovementDto.quantity,
      unitPrice: recordMovementDto.unitPrice,
      referenceNumber: recordMovementDto.referenceNumber,
      reason: recordMovementDto.reason,
      notes: recordMovementDto.notes,
      createdById: userId,
      createdAt: new Date(),
    };

    this.movements.set(movement.id, movement);

    // Audit log
    try {
      await this.auditLogRepo.save({
        organizationId,
        userId,
        entityType: 'InventoryMovement',
        entityId: movement.id,
        action: 'CREATE',
        newValues: {
          type: movement.type,
          quantity: movement.quantity,
        },
      });
    } catch (e) {
      // Silently fail
    }

    return this.movementToResponseDto(movement);
  }

  async performStockCount(
    organizationId: string,
    itemId: string,
    userId: string,
    stockCountDto: StockCountDto,
  ): Promise<InventoryItemResponseDto> {
    const item = this.inventoryItems.get(itemId);

    if (!item || item.organizationId !== organizationId) {
      throw new NotFoundException('Inventory item not found');
    }

    const previousQuantity = item.quantityOnHand;
    const discrepancy = stockCountDto.countedQuantity - previousQuantity;

    // Record adjustment if there's a discrepancy
    if (discrepancy !== 0) {
      const movement: InventoryMovement = {
        id: require('uuid').v4(),
        organizationId,
        inventoryItemId: itemId,
        type: 'ADJUSTMENT',
        quantity: Math.abs(discrepancy),
        referenceNumber: `STOCKCOUNT-${new Date().getTime()}`,
        reason: stockCountDto.discrepancyReason || 'Stock count discrepancy',
        notes: stockCountDto.notes,
        createdById: userId,
        createdAt: new Date(),
      };

      this.movements.set(movement.id, movement);
    }

    item.quantityOnHand = stockCountDto.countedQuantity;
    item.quantityAvailable = item.quantityOnHand - item.quantityReserved;
    item.lastCountDate = new Date();
    item.status = this.calculateStatus(item);
    item.updatedAt = new Date();

    this.inventoryItems.set(itemId, item);

    return this.itemToResponseDto(item);
  }

  async getLowStockAlerts(organizationId: string): Promise<LowStockAlertDto[]> {
    // This would need product data, so for now return empty
    const items = Array.from(this.inventoryItems.values()).filter(
      (i) => i.organizationId === organizationId && i.status === 'LOW_STOCK',
    );

    return items.map((i) => ({
      productId: i.productId,
      sku: i.variantSku || 'N/A',
      name: 'Product Name', // Will have product name when linked
      currentQuantity: i.quantityOnHand,
      reorderLevel: 0, // Will have reorder level from product
      reorderQuantity: 0, // Will have reorder quantity from product
    }));
  }

  async getMovementHistory(organizationId: string, itemId: string, page: number = 1, limit: number = 20): Promise<{ data: InventoryMovementResponseDto[]; total: number }> {
    const skip = (Math.max(page, 1) - 1) * Math.min(limit, 100);
    const take = Math.min(limit, 100);

    let movements = Array.from(this.movements.values())
      .filter((m) => m.organizationId === organizationId && m.inventoryItemId === itemId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    const total = movements.length;
    const data = movements.slice(skip, skip + take).map((m) => this.movementToResponseDto(m));

    return { data, total };
  }

  async getInventorySummary(organizationId: string): Promise<InventorySummaryDto> {
    const items = Array.from(this.inventoryItems.values()).filter((i) => i.organizationId === organizationId);

    const totalItems = items.length;
    const lowStockItems = items.filter((i) => i.status === 'LOW_STOCK').length;
    const outOfStockItems = items.filter((i) => i.status === 'OUT_OF_STOCK').length;
    const totalValueOnHand = items.reduce((sum, i) => sum + (i.quantityOnHand * (i.unitCost || 0)), 0);
    const totalValueReserved = items.reduce((sum, i) => sum + (i.quantityReserved * (i.unitCost || 0)), 0);

    return {
      totalItems,
      lowStockItems,
      outOfStockItems,
      totalValueOnHand,
      totalValueReserved,
    };
  }

  private calculateStatus(item: InventoryItem): string {
    if (item.quantityOnHand === 0) return 'OUT_OF_STOCK';
    if (item.quantityOnHand < 10) return 'LOW_STOCK'; // Hardcoded threshold for now
    return 'ACTIVE';
  }

  private itemToResponseDto(item: InventoryItem): InventoryItemResponseDto {
    return {
      id: item.id,
      productId: item.productId,
      variantSku: item.variantSku,
      batchLot: item.batchLot,
      warehouseLocation: item.warehouseLocation,
      quantityOnHand: item.quantityOnHand,
      quantityReserved: item.quantityReserved,
      quantityAvailable: item.quantityAvailable,
      quantityOnOrder: item.quantityOnOrder,
      unitCost: item.unitCost,
      expiryDate: item.expiryDate,
      status: item.status,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
  }

  private movementToResponseDto(movement: InventoryMovement): InventoryMovementResponseDto {
    return {
      id: movement.id,
      inventoryItemId: movement.inventoryItemId,
      type: movement.type,
      quantity: movement.quantity,
      unitPrice: movement.unitPrice,
      referenceNumber: movement.referenceNumber,
      reason: movement.reason,
      createdAt: movement.createdAt,
    };
  }
}
