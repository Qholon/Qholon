import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { AuditLog, ServiceCatalogItem } from '@database/entities';
import { CreateServiceDto, UpdateServiceDto } from './dto';

@Injectable()
export class ServicesService {
  constructor(
    @InjectRepository(ServiceCatalogItem)
    private servicesRepository: Repository<ServiceCatalogItem>,
    @InjectRepository(AuditLog)
    private auditLogsRepository: Repository<AuditLog>,
  ) {}

  async create(organizationId: string, userId: string, dto: CreateServiceDto) {
    const existing = await this.servicesRepository.findOne({ where: { organizationId, code: dto.code } });
    if (existing) {
      throw new BadRequestException('Service code already exists');
    }

    const service = await this.servicesRepository.save({
      ...dto,
      organizationId,
      createdById: userId,
    });

    await this.auditLogsRepository.save({
      organizationId,
      userId,
      entityType: 'ServiceCatalogItem',
      entityId: service.id,
      action: 'CREATE',
      newValues: service,
    });

    return service;
  }

  async findAll(organizationId: string, search?: string, status?: string) {
    const where: any = { organizationId };
    if (status) where.status = status;
    if (search) where.name = ILike(`%${search}%`);
    return this.servicesRepository.find({ where, order: { createdAt: 'DESC' } });
  }

  async findById(organizationId: string, id: string) {
    const service = await this.servicesRepository.findOne({ where: { id, organizationId } });
    if (!service) throw new NotFoundException('Service not found');
    return service;
  }

  async update(organizationId: string, userId: string, id: string, dto: UpdateServiceDto) {
    const service = await this.findById(organizationId, id);
    const oldValues = { ...service };
    const updated = await this.servicesRepository.save(this.servicesRepository.merge(service, dto));

    await this.auditLogsRepository.save({
      organizationId,
      userId,
      entityType: 'ServiceCatalogItem',
      entityId: id,
      action: 'UPDATE',
      oldValues,
      newValues: dto,
    });

    return updated;
  }

  async delete(organizationId: string, userId: string, id: string) {
    const service = await this.findById(organizationId, id);
    await this.servicesRepository.remove(service);
    await this.auditLogsRepository.save({
      organizationId,
      userId,
      entityType: 'ServiceCatalogItem',
      entityId: id,
      action: 'DELETE',
      oldValues: service,
    });
  }
}
