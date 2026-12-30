import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, ILike } from 'typeorm';
import { Lead } from '@database/entities';
import { AuditLog, User } from '@database/entities';
import { CreateLeadDto, UpdateLeadDto, LeadResponseDto, LeadFilterDto, ConvertLeadToOpportunityDto } from './dto';

@Injectable()
export class LeadsService {
  constructor(
    @InjectRepository(Lead) private leadRepo: Repository<Lead>,
    @InjectRepository(AuditLog) private auditLogRepo: Repository<AuditLog>,
    @InjectRepository(User) private userRepo: Repository<User>,
  ) {}

  async create(organizationId: string, userId: string, createLeadDto: CreateLeadDto): Promise<LeadResponseDto> {
    // Check email uniqueness within organization
    const existingLead = await this.leadRepo.findOne({
      where: { organizationId, email: createLeadDto.email },
    });

    if (existingLead) {
      throw new BadRequestException('Lead with this email already exists in this organization');
    }

    // Calculate initial lead score based on source
    const leadScore = this.calculateInitialLeadScore(createLeadDto.leadSource || 'OTHER');

    const lead = this.leadRepo.create({
      organizationId,
      ...createLeadDto,
      leadScore,
      createdById: userId,
    });

    const savedLead = await this.leadRepo.save(lead);

    // Audit log
    await this.auditLogRepo.save({
      organizationId,
      userId,
      entityType: 'Lead',
      entityId: savedLead.id,
      action: 'CREATE',
      newValues: {
        email: savedLead.email,
        firstName: savedLead.firstName,
        leadSource: savedLead.leadSource,
        status: savedLead.status,
      },
    });

    return this.toResponseDto(savedLead);
  }

  async findAll(organizationId: string, filterDto: LeadFilterDto): Promise<{ data: LeadResponseDto[]; total: number }> {
    const page = Math.max(filterDto.page || 1, 1);
    const limit = Math.min(filterDto.limit || 20, 100);
    const skip = (page - 1) * limit;
    const sortBy = filterDto.sortBy || 'createdAt';
    const sortOrder = filterDto.sortOrder || 'DESC';

    const query = this.leadRepo.createQueryBuilder('lead').where('lead.organizationId = :organizationId', { organizationId });

    // Search filter
    if (filterDto.search) {
      query.andWhere(
        '(lead.firstName ILIKE :search OR lead.lastName ILIKE :search OR lead.email ILIKE :search OR lead.companyName ILIKE :search)',
        { search: `%${filterDto.search}%` },
      );
    }

    // Status filter
    if (filterDto.status) {
      query.andWhere('lead.status = :status', { status: filterDto.status });
    }

    // Lead source filter
    if (filterDto.leadSource) {
      query.andWhere('lead.leadSource = :leadSource', { leadSource: filterDto.leadSource });
    }

    // Assigned to filter
    if (filterDto.assignedToId) {
      query.andWhere('lead.assignedToId = :assignedToId', { assignedToId: filterDto.assignedToId });
    }

    const [leads, total] = await query
      .orderBy(`lead.${sortBy}`, sortOrder as 'ASC' | 'DESC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      data: leads.map((lead) => this.toResponseDto(lead)),
      total,
    };
  }

  async findById(organizationId: string, leadId: string): Promise<LeadResponseDto> {
    const lead = await this.leadRepo.findOne({
      where: { id: leadId, organizationId },
      relations: ['assignedTo', 'createdBy'],
    });

    if (!lead) {
      throw new NotFoundException('Lead not found');
    }

    return this.toResponseDto(lead);
  }

  async update(organizationId: string, leadId: string, userId: string, updateLeadDto: UpdateLeadDto): Promise<LeadResponseDto> {
    const lead = await this.leadRepo.findOne({
      where: { id: leadId, organizationId },
    });

    if (!lead) {
      throw new NotFoundException('Lead not found');
    }

    // Check email uniqueness if email is being updated
    if (updateLeadDto.email && updateLeadDto.email !== lead.email) {
      const existingLead = await this.leadRepo.findOne({
        where: { organizationId, email: updateLeadDto.email },
      });

      if (existingLead) {
        throw new BadRequestException('Lead with this email already exists');
      }
    }

    const oldValues = { ...lead };

    // Update lead
    Object.assign(lead, updateLeadDto);
    const updatedLead = await this.leadRepo.save(lead);

    // Audit log
    await this.auditLogRepo.save({
      organizationId,
      userId,
      entityType: 'Lead',
      entityId: leadId,
      action: 'UPDATE',
      oldValues,
      newValues: updateLeadDto,
    });

    return this.toResponseDto(updatedLead);
  }

  async delete(organizationId: string, leadId: string, userId: string): Promise<void> {
    const lead = await this.leadRepo.findOne({
      where: { id: leadId, organizationId },
    });

    if (!lead) {
      throw new NotFoundException('Lead not found');
    }

    await this.leadRepo.remove(lead);

    // Audit log
    await this.auditLogRepo.save({
      organizationId,
      userId,
      entityType: 'Lead',
      entityId: leadId,
      action: 'DELETE',
      oldValues: {
        email: lead.email,
        firstName: lead.firstName,
        companyName: lead.companyName,
      },
    });
  }

  async updateStatus(organizationId: string, leadId: string, userId: string, status: string): Promise<LeadResponseDto> {
    const lead = await this.leadRepo.findOne({
      where: { id: leadId, organizationId },
    });

    if (!lead) {
      throw new NotFoundException('Lead not found');
    }

    const oldStatus = lead.status;
    lead.status = status;
    const updatedLead = await this.leadRepo.save(lead);

    // Audit log
    await this.auditLogRepo.save({
      organizationId,
      userId,
      entityType: 'Lead',
      entityId: leadId,
      action: 'UPDATE_STATUS',
      oldValues: { status: oldStatus },
      newValues: { status },
    });

    return this.toResponseDto(updatedLead);
  }

  async assignLead(organizationId: string, leadId: string, userId: string, assignedToId: string): Promise<LeadResponseDto> {
    const lead = await this.leadRepo.findOne({
      where: { id: leadId, organizationId },
    });

    if (!lead) {
      throw new NotFoundException('Lead not found');
    }

    // Verify assigned user exists and belongs to same organization
    const assignedUser = await this.userRepo.findOne({
      where: { id: assignedToId, organizationId },
    });

    if (!assignedUser) {
      throw new BadRequestException('Assigned user not found in this organization');
    }

    const oldAssignedTo = lead.assignedToId;
    lead.assignedToId = assignedToId;
    const updatedLead = await this.leadRepo.save(lead);

    // Audit log
    await this.auditLogRepo.save({
      organizationId,
      userId,
      entityType: 'Lead',
      entityId: leadId,
      action: 'ASSIGN',
      oldValues: { assignedToId: oldAssignedTo },
      newValues: { assignedToId },
    });

    return this.toResponseDto(updatedLead);
  }

  async getLeadsBySource(organizationId: string, leadSource: string): Promise<LeadResponseDto[]> {
    const leads = await this.leadRepo.find({
      where: { organizationId, leadSource },
      order: { createdAt: 'DESC' },
    });

    return leads.map((lead) => this.toResponseDto(lead));
  }

  async getLeadsByStatus(organizationId: string, status: string): Promise<LeadResponseDto[]> {
    const leads = await this.leadRepo.find({
      where: { organizationId, status },
      order: { createdAt: 'DESC' },
    });

    return leads.map((lead) => this.toResponseDto(lead));
  }

  async getLeadsByTag(organizationId: string, tag: string): Promise<LeadResponseDto[]> {
    const leads = await this.leadRepo
      .createQueryBuilder('lead')
      .where('lead.organizationId = :organizationId', { organizationId })
      .andWhere(':tag = ANY(lead.tags)', { tag })
      .orderBy('lead.createdAt', 'DESC')
      .getMany();

    return leads.map((lead) => this.toResponseDto(lead));
  }

  async updateLeadScore(organizationId: string, leadId: string, userId: string, leadScore: number): Promise<LeadResponseDto> {
    const lead = await this.leadRepo.findOne({
      where: { id: leadId, organizationId },
    });

    if (!lead) {
      throw new NotFoundException('Lead not found');
    }

    const oldScore = lead.leadScore;
    lead.leadScore = Math.min(Math.max(leadScore, 0), 100); // Clamp between 0-100
    const updatedLead = await this.leadRepo.save(lead);

    // Audit log
    await this.auditLogRepo.save({
      organizationId,
      userId,
      entityType: 'Lead',
      entityId: leadId,
      action: 'UPDATE_SCORE',
      oldValues: { leadScore: oldScore },
      newValues: { leadScore: updatedLead.leadScore },
    });

    return this.toResponseDto(updatedLead);
  }

  private calculateInitialLeadScore(leadSource: string): number {
    // Different lead sources have different initial scores
    const scoreMap = {
      REFERRAL: 80,
      INBOUND: 70,
      WEBSITE: 60,
      PHONE_CALL: 75,
      EMAIL: 65,
      TRADE_SHOW: 50,
      SOCIAL_MEDIA: 45,
      ADVERTISING: 55,
      OTHER: 40,
    };

    return scoreMap[leadSource] || 40;
  }

  private toResponseDto(lead: Lead): LeadResponseDto {
    return {
      id: lead.id,
      firstName: lead.firstName,
      lastName: lead.lastName,
      email: lead.email,
      phone: lead.phone,
      companyName: lead.companyName,
      jobTitle: lead.jobTitle,
      industry: lead.industry,
      leadSource: lead.leadSource,
      status: lead.status,
      leadScore: lead.leadScore,
      assignedToId: lead.assignedToId,
      estimatedValue: lead.estimatedValue,
      priority: lead.priority,
      notes: lead.notes,
      tags: lead.tags || [],
      followUpDate: lead.followUpDate,
      createdById: lead.createdById,
      createdAt: lead.createdAt,
      updatedAt: lead.updatedAt,
    };
  }
}
