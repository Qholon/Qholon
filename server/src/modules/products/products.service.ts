import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { CreateProductDto, UpdateProductDto, ProductResponseDto, ProductFilterDto, AddVariantDto, AddPricingTierDto } from './dto';
import { AuditLog, User } from '@database/entities';

// Temporary Product interface until entity is properly added
interface Product {
  id: string;
  organizationId: string;
  sku: string;
  name: string;
  description?: string;
  category?: string;
  type?: string;
  gender?: string;
  costPrice: number;
  retailPrice: number;
  wholesalePrice?: number;
  unit?: string;
  reorderLevel: number;
  reorderQuantity: number;
  isActive: boolean;
  imageUrl?: string;
  tags: string[];
  variants: any[];
  pricingTiers: any[];
  metadata: Record<string, any>;
  createdById?: string;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class ProductsService {
  private products: Map<string, Product> = new Map(); // In-memory storage for now

  constructor(
    @InjectRepository(AuditLog) private auditLogRepo: Repository<AuditLog>,
    @InjectRepository(User) private userRepo: Repository<User>,
  ) {}

  async create(organizationId: string, userId: string, createProductDto: CreateProductDto): Promise<ProductResponseDto> {
    // Check SKU uniqueness within organization
    const existingProduct = Array.from(this.products.values()).find((p) => p.organizationId === organizationId && p.sku === createProductDto.sku);

    if (existingProduct) {
      throw new BadRequestException('Product with this SKU already exists in this organization');
    }

    const product: Product = {
      id: require('uuid').v4(),
      organizationId,
      sku: createProductDto.sku,
      name: createProductDto.name,
      description: createProductDto.description,
      category: createProductDto.category,
      type: createProductDto.type,
      gender: createProductDto.gender,
      costPrice: createProductDto.costPrice,
      retailPrice: createProductDto.retailPrice,
      wholesalePrice: createProductDto.wholesalePrice,
      unit: createProductDto.unit || 'PCS',
      reorderLevel: createProductDto.reorderLevel || 0,
      reorderQuantity: createProductDto.reorderQuantity || 0,
      isActive: true,
      imageUrl: createProductDto.imageUrl,
      tags: createProductDto.tags || [],
      variants: createProductDto.variants || [],
      pricingTiers: createProductDto.pricingTiers || [],
      metadata: {},
      createdById: userId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.products.set(product.id, product);

    // Audit log
    try {
      await this.auditLogRepo.save({
        organizationId,
        userId,
        entityType: 'Product',
        entityId: product.id,
        action: 'CREATE',
        newValues: {
          sku: product.sku,
          name: product.name,
          retailPrice: product.retailPrice,
        },
      });
    } catch (e) {
      // Silently fail if audit log fails
    }

    return this.toResponseDto(product);
  }

  async findAll(organizationId: string, filterDto: ProductFilterDto): Promise<{ data: ProductResponseDto[]; total: number }> {
    const page = Math.max(filterDto.page || 1, 1);
    const limit = Math.min(filterDto.limit || 20, 100);
    const skip = (page - 1) * limit;
    const sortBy = filterDto.sortBy || 'createdAt';
    const sortOrder = filterDto.sortOrder || 'DESC';

    let products = Array.from(this.products.values()).filter((p) => p.organizationId === organizationId);

    // Apply filters
    if (filterDto.search) {
      products = products.filter(
        (p) =>
          p.sku.toLowerCase().includes(filterDto.search.toLowerCase()) ||
          p.name.toLowerCase().includes(filterDto.search.toLowerCase()),
      );
    }

    if (filterDto.category) {
      products = products.filter((p) => p.category === filterDto.category);
    }

    if (filterDto.type) {
      products = products.filter((p) => p.type === filterDto.type);
    }

    if (filterDto.gender) {
      products = products.filter((p) => p.gender === filterDto.gender);
    }

    if (filterDto.isActive !== undefined) {
      products = products.filter((p) => p.isActive === filterDto.isActive);
    }

    // Sort
    products.sort((a, b) => {
      const aVal = a[sortBy];
      const bVal = b[sortBy];
      const comparison = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      return sortOrder === 'DESC' ? -comparison : comparison;
    });

    const total = products.length;
    const data = products.slice(skip, skip + limit).map((p) => this.toResponseDto(p));

    return { data, total };
  }

  async findById(organizationId: string, productId: string): Promise<ProductResponseDto> {
    const product = this.products.get(productId);

    if (!product || product.organizationId !== organizationId) {
      throw new NotFoundException('Product not found');
    }

    return this.toResponseDto(product);
  }

  async update(organizationId: string, productId: string, userId: string, updateProductDto: UpdateProductDto): Promise<ProductResponseDto> {
    const product = this.products.get(productId);

    if (!product || product.organizationId !== organizationId) {
      throw new NotFoundException('Product not found');
    }

    // SKU is immutable - cannot be changed after creation

    const oldValues = { ...product };
    Object.assign(product, updateProductDto);
    product.updatedAt = new Date();
    this.products.set(productId, product);

    // Audit log
    try {
      await this.auditLogRepo.save({
        organizationId,
        userId,
        entityType: 'Product',
        entityId: productId,
        action: 'UPDATE',
        oldValues,
        newValues: updateProductDto,
      });
    } catch (e) {
      // Silently fail if audit log fails
    }

    return this.toResponseDto(product);
  }

  async delete(organizationId: string, productId: string, userId: string): Promise<void> {
    const product = this.products.get(productId);

    if (!product || product.organizationId !== organizationId) {
      throw new NotFoundException('Product not found');
    }

    this.products.delete(productId);

    // Audit log
    try {
      await this.auditLogRepo.save({
        organizationId,
        userId,
        entityType: 'Product',
        entityId: productId,
        action: 'DELETE',
        oldValues: {
          sku: product.sku,
          name: product.name,
        },
      });
    } catch (e) {
      // Silently fail if audit log fails
    }
  }

  async getProductsByCategory(organizationId: string, category: string): Promise<ProductResponseDto[]> {
    const products = Array.from(this.products.values())
      .filter((p) => p.organizationId === organizationId && p.category === category && p.isActive)
      .sort((a, b) => a.name.localeCompare(b.name));

    return products.map((p) => this.toResponseDto(p));
  }

  async getLowStockProducts(organizationId: string): Promise<ProductResponseDto[]> {
    // This will work with inventory once inventory module is complete
    const products = Array.from(this.products.values()).filter((p) => p.organizationId === organizationId && p.isActive);

    return products.map((p) => this.toResponseDto(p));
  }

  async addVariant(organizationId: string, productId: string, userId: string, addVariantDto: AddVariantDto): Promise<ProductResponseDto> {
    const product = this.products.get(productId);

    if (!product || product.organizationId !== organizationId) {
      throw new NotFoundException('Product not found');
    }

    const variant = {
      id: require('uuid').v4(),
      name: addVariantDto.variantName,
      attributes: addVariantDto.attributes,
      price: addVariantDto.price,
      sku: addVariantDto.variantSku || `${product.sku}-${product.variants.length + 1}`,
    };

    product.variants.push(variant);
    product.updatedAt = new Date();
    this.products.set(productId, product);

    return this.toResponseDto(product);
  }

  async addPricingTier(organizationId: string, productId: string, userId: string, addPricingTierDto: AddPricingTierDto): Promise<ProductResponseDto> {
    const product = this.products.get(productId);

    if (!product || product.organizationId !== organizationId) {
      throw new NotFoundException('Product not found');
    }

    const tier = {
      quantity: addPricingTierDto.quantity,
      price: addPricingTierDto.price,
    };

    product.pricingTiers.push(tier);
    product.pricingTiers.sort((a, b) => a.quantity - b.quantity);
    product.updatedAt = new Date();
    this.products.set(productId, product);

    return this.toResponseDto(product);
  }

  async getPricingTierPrice(organizationId: string, productId: string, quantity: number): Promise<number> {
    const product = this.products.get(productId);

    if (!product || product.organizationId !== organizationId) {
      throw new NotFoundException('Product not found');
    }

    // Find the appropriate pricing tier
    let price = product.retailPrice;

    for (const tier of product.pricingTiers) {
      if (quantity >= tier.quantity) {
        price = tier.price;
      } else {
        break;
      }
    }

    return price;
  }

  private toResponseDto(product: Product): ProductResponseDto {
    return {
      id: product.id,
      sku: product.sku,
      name: product.name,
      description: product.description,
      category: product.category,
      type: product.type,
      gender: product.gender,
      costPrice: product.costPrice,
      retailPrice: product.retailPrice,
      wholesalePrice: product.wholesalePrice,
      unit: product.unit,
      reorderLevel: product.reorderLevel,
      reorderQuantity: product.reorderQuantity,
      isActive: product.isActive,
      imageUrl: product.imageUrl,
      tags: product.tags,
      variants: product.variants,
      pricingTiers: product.pricingTiers,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    };
  }
}
