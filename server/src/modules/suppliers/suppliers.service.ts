import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  CreateSupplierDto,
  UpdateSupplierDto,
  SupplierResponseDto,
  SupplierFilterDto,
  AddPricingAgreementDto,
  UpdatePricingAgreementDto,
  SupplierPerformanceDto,
  SupplierComparisonDto,
} from './dto';
import { AuditLog, User } from '@database/entities';

// Temporary interface until entity is properly added
interface Supplier {
  id: string;
  organizationId: string;
  name: string;
  companyRegistration?: string;
  email?: string;
  phone?: string;
  website?: string;
  address?: string;
  city?: string;
  country?: string;
  postalCode?: string;
  contactPerson?: string;
  paymentTerms?: string;
  leadTimeDays: number;
  qualityRating: number;
  reliabilityScore: number;
  isActive: boolean;
  categories: string[];
  notes?: string;
  pricingAgreements: any[];
  metadata: Record<string, any>;
  createdById?: string;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class SuppliersService {
  private suppliers: Map<string, Supplier> = new Map();

  constructor(
    @InjectRepository(AuditLog) private auditLogRepo: Repository<AuditLog>,
    @InjectRepository(User) private userRepo: Repository<User>,
  ) {}

  async create(organizationId: string, userId: string, createSupplierDto: CreateSupplierDto): Promise<SupplierResponseDto> {
    const supplier: Supplier = {
      id: require('uuid').v4(),
      organizationId,
      name: createSupplierDto.name,
      companyRegistration: createSupplierDto.companyRegistration,
      email: createSupplierDto.email,
      phone: createSupplierDto.phone,
      website: createSupplierDto.website,
      address: createSupplierDto.address,
      city: createSupplierDto.city,
      country: createSupplierDto.country,
      postalCode: createSupplierDto.postalCode,
      contactPerson: createSupplierDto.contactPerson,
      paymentTerms: createSupplierDto.paymentTerms || 'NET30',
      leadTimeDays: createSupplierDto.leadTimeDays || 7,
      qualityRating: createSupplierDto.qualityRating || 3,
      reliabilityScore: createSupplierDto.reliabilityScore || 75,
      isActive: true,
      categories: createSupplierDto.categories || [],
      notes: createSupplierDto.notes,
      pricingAgreements: createSupplierDto.pricingAgreements || [],
      metadata: {},
      createdById: userId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.suppliers.set(supplier.id, supplier);

    // Audit log
    try {
      await this.auditLogRepo.save({
        organizationId,
        userId,
        entityType: 'Supplier',
        entityId: supplier.id,
        action: 'CREATE',
        newValues: {
          name: supplier.name,
          leadTimeDays: supplier.leadTimeDays,
        },
      });
    } catch (e) {
      // Silently fail
    }

    return this.toResponseDto(supplier);
  }

  async findAll(organizationId: string, filterDto: SupplierFilterDto): Promise<{ data: SupplierResponseDto[]; total: number }> {
    const page = Math.max(filterDto.page || 1, 1);
    const limit = Math.min(filterDto.limit || 20, 100);
    const skip = (page - 1) * limit;
    const sortBy = filterDto.sortBy || 'createdAt';
    const sortOrder = filterDto.sortOrder || 'DESC';

    let suppliers = Array.from(this.suppliers.values()).filter((s) => s.organizationId === organizationId);

    // Apply filters
    if (filterDto.search) {
      suppliers = suppliers.filter(
        (s) =>
          s.name.toLowerCase().includes(filterDto.search.toLowerCase()) ||
          s.email?.toLowerCase().includes(filterDto.search.toLowerCase()) ||
          s.companyRegistration?.includes(filterDto.search),
      );
    }

    if (filterDto.category) {
      suppliers = suppliers.filter((s) => s.categories.includes(filterDto.category));
    }

    if (filterDto.minQualityRating) {
      suppliers = suppliers.filter((s) => s.qualityRating >= filterDto.minQualityRating);
    }

    if (filterDto.isActive !== undefined) {
      suppliers = suppliers.filter((s) => s.isActive === filterDto.isActive);
    }

    // Sort
    suppliers.sort((a, b) => {
      const aVal = a[sortBy];
      const bVal = b[sortBy];
      const comparison = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      return sortOrder === 'DESC' ? -comparison : comparison;
    });

    const total = suppliers.length;
    const data = suppliers.slice(skip, skip + limit).map((s) => this.toResponseDto(s));

    return { data, total };
  }

  async findById(organizationId: string, supplierId: string): Promise<SupplierResponseDto> {
    const supplier = this.suppliers.get(supplierId);

    if (!supplier || supplier.organizationId !== organizationId) {
      throw new NotFoundException('Supplier not found');
    }

    return this.toResponseDto(supplier);
  }

  async update(organizationId: string, supplierId: string, userId: string, updateSupplierDto: UpdateSupplierDto): Promise<SupplierResponseDto> {
    const supplier = this.suppliers.get(supplierId);

    if (!supplier || supplier.organizationId !== organizationId) {
      throw new NotFoundException('Supplier not found');
    }

    const oldValues = { ...supplier };
    Object.assign(supplier, updateSupplierDto);
    supplier.updatedAt = new Date();
    this.suppliers.set(supplierId, supplier);

    // Audit log
    try {
      await this.auditLogRepo.save({
        organizationId,
        userId,
        entityType: 'Supplier',
        entityId: supplierId,
        action: 'UPDATE',
        oldValues: { name: oldValues.name },
        newValues: { name: supplier.name },
      });
    } catch (e) {
      // Silently fail
    }

    return this.toResponseDto(supplier);
  }

  async delete(organizationId: string, supplierId: string, userId: string): Promise<void> {
    const supplier = this.suppliers.get(supplierId);

    if (!supplier || supplier.organizationId !== organizationId) {
      throw new NotFoundException('Supplier not found');
    }

    this.suppliers.delete(supplierId);

    // Audit log
    try {
      await this.auditLogRepo.save({
        organizationId,
        userId,
        entityType: 'Supplier',
        entityId: supplierId,
        action: 'DELETE',
        oldValues: { name: supplier.name },
      });
    } catch (e) {
      // Silently fail
    }
  }

  async getSuppliersByCategory(organizationId: string, category: string): Promise<SupplierResponseDto[]> {
    const suppliers = Array.from(this.suppliers.values())
      .filter((s) => s.organizationId === organizationId && s.categories.includes(category) && s.isActive)
      .sort((a, b) => b.qualityRating - a.qualityRating);

    return suppliers.map((s) => this.toResponseDto(s));
  }

  async getSuppliersByQuality(organizationId: string, minRating: number): Promise<SupplierResponseDto[]> {
    const suppliers = Array.from(this.suppliers.values())
      .filter((s) => s.organizationId === organizationId && s.qualityRating >= minRating && s.isActive)
      .sort((a, b) => b.qualityRating - a.qualityRating);

    return suppliers.map((s) => this.toResponseDto(s));
  }

  async addPricingAgreement(
    organizationId: string,
    supplierId: string,
    userId: string,
    addPricingAgreementDto: AddPricingAgreementDto,
  ): Promise<SupplierResponseDto> {
    const supplier = this.suppliers.get(supplierId);

    if (!supplier || supplier.organizationId !== organizationId) {
      throw new NotFoundException('Supplier not found');
    }

    const agreement = {
      id: require('uuid').v4(),
      productSku: addPricingAgreementDto.productSku,
      unitPrice: addPricingAgreementDto.unitPrice,
      minimumOrderQuantity: addPricingAgreementDto.minimumOrderQuantity,
      leadTimeDays: addPricingAgreementDto.leadTimeDays || supplier.leadTimeDays,
      notes: addPricingAgreementDto.notes,
      createdAt: new Date(),
    };

    supplier.pricingAgreements.push(agreement);
    supplier.updatedAt = new Date();
    this.suppliers.set(supplierId, supplier);

    return this.toResponseDto(supplier);
  }

  async updatePricingAgreement(
    organizationId: string,
    supplierId: string,
    agreementId: string,
    userId: string,
    updatePricingAgreementDto: UpdatePricingAgreementDto,
  ): Promise<SupplierResponseDto> {
    const supplier = this.suppliers.get(supplierId);

    if (!supplier || supplier.organizationId !== organizationId) {
      throw new NotFoundException('Supplier not found');
    }

    const agreement = supplier.pricingAgreements.find((a: any) => a.id === agreementId);

    if (!agreement) {
      throw new NotFoundException('Pricing agreement not found');
    }

    Object.assign(agreement, updatePricingAgreementDto);
    supplier.updatedAt = new Date();
    this.suppliers.set(supplierId, supplier);

    return this.toResponseDto(supplier);
  }

  async removePricingAgreement(organizationId: string, supplierId: string, agreementId: string, userId: string): Promise<SupplierResponseDto> {
    const supplier = this.suppliers.get(supplierId);

    if (!supplier || supplier.organizationId !== organizationId) {
      throw new NotFoundException('Supplier not found');
    }

    supplier.pricingAgreements = supplier.pricingAgreements.filter((a: any) => a.id !== agreementId);
    supplier.updatedAt = new Date();
    this.suppliers.set(supplierId, supplier);

    return this.toResponseDto(supplier);
  }

  async getSupplierForProduct(organizationId: string, productSku: string): Promise<SupplierComparisonDto> {
    const suppliers = Array.from(this.suppliers.values())
      .filter((s) => s.organizationId === organizationId && s.isActive)
      .map((s) => ({
        supplierId: s.id,
        supplierName: s.name,
        agreement: s.pricingAgreements.find((a: any) => a.productSku === productSku),
      }))
      .filter((s) => s.agreement)
      .map((s) => ({
        supplierId: s.supplierId,
        supplierName: s.supplierName,
        unitPrice: s.agreement.unitPrice,
        leadTimeDays: s.agreement.leadTimeDays,
        minimumOrderQuantity: s.agreement.minimumOrderQuantity,
        qualityRating: Array.from(this.suppliers.values()).find((sup) => sup.id === s.supplierId).qualityRating,
      }));

    return {
      productSku,
      suppliers,
    };
  }

  async getSupplierPerformance(organizationId: string, supplierId: string): Promise<SupplierPerformanceDto> {
    const supplier = this.suppliers.get(supplierId);

    if (!supplier || supplier.organizationId !== organizationId) {
      throw new NotFoundException('Supplier not found');
    }

    // Placeholder performance metrics - would be calculated from purchase orders
    return {
      supplierId: supplier.id,
      supplierName: supplier.name,
      totalOrders: 0,
      totalSpent: 0,
      averageLeadTime: supplier.leadTimeDays,
      qualityRating: supplier.qualityRating,
      reliabilityScore: supplier.reliabilityScore,
      lastOrderDate: new Date(),
      onTimeDeliveryRate: 95,
    };
  }

  private toResponseDto(supplier: Supplier): SupplierResponseDto {
    return {
      id: supplier.id,
      name: supplier.name,
      companyRegistration: supplier.companyRegistration,
      email: supplier.email,
      phone: supplier.phone,
      website: supplier.website,
      address: supplier.address,
      city: supplier.city,
      country: supplier.country,
      postalCode: supplier.postalCode,
      contactPerson: supplier.contactPerson,
      paymentTerms: supplier.paymentTerms,
      leadTimeDays: supplier.leadTimeDays,
      qualityRating: supplier.qualityRating,
      reliabilityScore: supplier.reliabilityScore,
      isActive: supplier.isActive,
      categories: supplier.categories,
      notes: supplier.notes,
      pricingAgreements: supplier.pricingAgreements,
      createdAt: supplier.createdAt,
      updatedAt: supplier.updatedAt,
    };
  }
}
