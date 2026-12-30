import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog, Contract, ContractVersion } from '@database/entities';
import { CreateContractDto, CreateContractVersionDto, UpdateContractDto } from './dto';

@Injectable()
export class ContractsService {
  constructor(
    @InjectRepository(Contract)
    private contractsRepository: Repository<Contract>,
    @InjectRepository(ContractVersion)
    private versionsRepository: Repository<ContractVersion>,
    @InjectRepository(AuditLog)
    private auditLogsRepository: Repository<AuditLog>,
  ) {}

  async create(organizationId: string, userId: string, dto: CreateContractDto) {
    const contract = await this.contractsRepository.save({
      ...dto,
      organizationId,
      createdById: userId,
      effectiveDate: dto.effectiveDate ? new Date(dto.effectiveDate) : null,
      expirationDate: dto.expirationDate ? new Date(dto.expirationDate) : null,
      value: dto.value || 0,
      currency: dto.currency || 'USD',
      autoRenew: dto.autoRenew || false,
    });

    await this.versionsRepository.save({
      organizationId,
      contractId: contract.id,
      versionNumber: 1,
      body: dto.body || '',
      redlines: [],
      createdById: userId,
    });

    await this.auditLogsRepository.save({ organizationId, userId, entityType: 'Contract', entityId: contract.id, action: 'CREATE', newValues: contract });
    return contract;
  }

  findAll(organizationId: string) {
    return this.contractsRepository.find({ where: { organizationId }, order: { createdAt: 'DESC' } });
  }

  async findById(organizationId: string, id: string) {
    const contract = await this.contractsRepository.findOne({ where: { id, organizationId } });
    if (!contract) throw new NotFoundException('Contract not found');
    return contract;
  }

  getVersions(organizationId: string, contractId: string) {
    return this.versionsRepository.find({ where: { organizationId, contractId }, order: { versionNumber: 'DESC' } });
  }

  async update(organizationId: string, userId: string, id: string, dto: UpdateContractDto) {
    const contract = await this.findById(organizationId, id);
    const oldValues = { ...contract };
    const updated = await this.contractsRepository.save(this.contractsRepository.merge(contract, dto));
    await this.auditLogsRepository.save({ organizationId, userId, entityType: 'Contract', entityId: id, action: 'UPDATE', oldValues, newValues: dto });
    return updated;
  }

  async createVersion(organizationId: string, userId: string, contractId: string, dto: CreateContractVersionDto) {
    await this.findById(organizationId, contractId);
    const count = await this.versionsRepository.count({ where: { organizationId, contractId } });
    const version = await this.versionsRepository.save({
      organizationId,
      contractId,
      versionNumber: count + 1,
      body: dto.body,
      redlines: dto.redlines || [],
      createdById: userId,
    });
    await this.auditLogsRepository.save({ organizationId, userId, entityType: 'ContractVersion', entityId: version.id, action: 'CREATE', newValues: version });
    return version;
  }

  async submitForApproval(organizationId: string, userId: string, id: string) {
    return this.update(organizationId, userId, id, { status: 'APPROVAL' });
  }
}
