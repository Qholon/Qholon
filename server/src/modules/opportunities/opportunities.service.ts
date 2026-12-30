import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Opportunity, Lead, Contact, User, AuditLog } from '@database/entities';
import {
  CreateOpportunityDto,
  UpdateOpportunityDto,
  OpportunityResponseDto,
  OpportunityFilterDto,
  UpdateOpportunityStageDto,
  PipelineAnalyticsDto,
} from './dto';

@Injectable()
export class OpportunitiesService {
  constructor(
    @InjectRepository(Opportunity) private opportunityRepo: Repository<Opportunity>,
    @InjectRepository(Lead) private leadRepo: Repository<Lead>,
    @InjectRepository(Contact) private contactRepo: Repository<Contact>,
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(AuditLog) private auditLogRepo: Repository<AuditLog>,
  ) {}

  async create(organizationId: string, userId: string, createOppDto: CreateOpportunityDto): Promise<OpportunityResponseDto> {
    // Calculate forecast value
    const probability = createOppDto.probability || 0;
    const forecastValue = (createOppDto.value * probability) / 100;

    const opportunity = this.opportunityRepo.create({
      organizationId,
      ...createOppDto,
      forecastValue,
      createdById: userId,
    });

    const savedOpp = await this.opportunityRepo.save(opportunity);

    // Audit log
    await this.auditLogRepo.save({
      organizationId,
      userId,
      entityType: 'Opportunity',
      entityId: savedOpp.id,
      action: 'CREATE',
      newValues: {
        name: savedOpp.name,
        value: savedOpp.value,
        stage: savedOpp.stage,
      },
    });

    return this.toResponseDto(savedOpp);
  }

  async findAll(organizationId: string, filterDto: OpportunityFilterDto): Promise<{ data: OpportunityResponseDto[]; total: number }> {
    const page = Math.max(filterDto.page || 1, 1);
    const limit = Math.min(filterDto.limit || 20, 100);
    const skip = (page - 1) * limit;
    const sortBy = filterDto.sortBy || 'createdAt';
    const sortOrder = filterDto.sortOrder || 'DESC';

    const query = this.opportunityRepo.createQueryBuilder('opp').where('opp.organizationId = :organizationId', { organizationId });

    // Search filter
    if (filterDto.search) {
      query.andWhere('opp.name ILIKE :search', { search: `%${filterDto.search}%` });
    }

    // Stage filter
    if (filterDto.stage) {
      query.andWhere('opp.stage = :stage', { stage: filterDto.stage });
    }

    // Assigned to filter
    if (filterDto.assignedToId) {
      query.andWhere('opp.assignedToId = :assignedToId', { assignedToId: filterDto.assignedToId });
    }

    const [opps, total] = await query
      .orderBy(`opp.${sortBy}`, sortOrder as 'ASC' | 'DESC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      data: opps.map((opp) => this.toResponseDto(opp)),
      total,
    };
  }

  async findById(organizationId: string, oppId: string): Promise<OpportunityResponseDto> {
    const opp = await this.opportunityRepo.findOne({
      where: { id: oppId, organizationId },
      relations: ['lead', 'contact', 'assignedTo'],
    });

    if (!opp) {
      throw new NotFoundException('Opportunity not found');
    }

    return this.toResponseDto(opp);
  }

  async update(organizationId: string, oppId: string, userId: string, updateOppDto: UpdateOpportunityDto): Promise<OpportunityResponseDto> {
    const opp = await this.opportunityRepo.findOne({
      where: { id: oppId, organizationId },
    });

    if (!opp) {
      throw new NotFoundException('Opportunity not found');
    }

    const oldValues = { ...opp };

    // Recalculate forecast value if probability or value changed
    if (updateOppDto.probability !== undefined || updateOppDto.value !== undefined) {
      const probability = updateOppDto.probability !== undefined ? updateOppDto.probability : opp.probability;
      const value = updateOppDto.value !== undefined ? updateOppDto.value : opp.value;
      opp.forecastValue = (value * probability) / 100;
    }

    Object.assign(opp, updateOppDto);
    const updatedOpp = await this.opportunityRepo.save(opp);

    // Audit log
    await this.auditLogRepo.save({
      organizationId,
      userId,
      entityType: 'Opportunity',
      entityId: oppId,
      action: 'UPDATE',
      oldValues,
      newValues: updateOppDto,
    });

    return this.toResponseDto(updatedOpp);
  }

  async delete(organizationId: string, oppId: string, userId: string): Promise<void> {
    const opp = await this.opportunityRepo.findOne({
      where: { id: oppId, organizationId },
    });

    if (!opp) {
      throw new NotFoundException('Opportunity not found');
    }

    await this.opportunityRepo.remove(opp);

    // Audit log
    await this.auditLogRepo.save({
      organizationId,
      userId,
      entityType: 'Opportunity',
      entityId: oppId,
      action: 'DELETE',
      oldValues: {
        name: opp.name,
        value: opp.value,
        stage: opp.stage,
      },
    });
  }

  async updateStage(
    organizationId: string,
    oppId: string,
    userId: string,
    updateStageDto: UpdateOpportunityStageDto,
  ): Promise<OpportunityResponseDto> {
    const opp = await this.opportunityRepo.findOne({
      where: { id: oppId, organizationId },
    });

    if (!opp) {
      throw new NotFoundException('Opportunity not found');
    }

    const oldStage = opp.stage;

    // Update stage and related fields
    opp.stage = updateStageDto.stage;

    if (updateStageDto.probability !== undefined) {
      opp.probability = updateStageDto.probability;
    }

    if (updateStageDto.stage === 'WON') {
      opp.closedDate = new Date();
      opp.winReason = updateStageDto.winReason;
    } else if (updateStageDto.stage === 'LOST') {
      opp.closedDate = new Date();
      opp.lossReason = updateStageDto.lossReason;
    }

    // Recalculate forecast value
    opp.forecastValue = (opp.value * opp.probability) / 100;

    const updatedOpp = await this.opportunityRepo.save(opp);

    // Audit log
    await this.auditLogRepo.save({
      organizationId,
      userId,
      entityType: 'Opportunity',
      entityId: oppId,
      action: 'UPDATE_STAGE',
      oldValues: { stage: oldStage },
      newValues: { stage: updateStageDto.stage },
    });

    return this.toResponseDto(updatedOpp);
  }

  async getPipelineAnalytics(organizationId: string): Promise<PipelineAnalyticsDto[]> {
    const stages = ['PROSPECT', 'QUALIFICATION', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST'];

    const analytics: PipelineAnalyticsDto[] = [];

    for (const stage of stages) {
      const opps = await this.opportunityRepo.find({
        where: { organizationId, stage },
      });

      if (opps.length > 0) {
        const totalValue = opps.reduce((sum, opp) => sum + Number(opp.value), 0);
        const avgProbability = opps.reduce((sum, opp) => sum + opp.probability, 0) / opps.length;
        const forecastValue = opps.reduce((sum, opp) => sum + Number(opp.forecastValue), 0);

        analytics.push({
          stage,
          count: opps.length,
          totalValue,
          avgProbability,
          forecastValue,
        });
      }
    }

    return analytics;
  }

  async getOpportunitiesByStage(organizationId: string, stage: string): Promise<OpportunityResponseDto[]> {
    const opps = await this.opportunityRepo.find({
      where: { organizationId, stage },
      order: { createdAt: 'DESC' },
    });

    return opps.map((opp) => this.toResponseDto(opp));
  }

  async getOpportunitiesByUser(organizationId: string, userId: string): Promise<OpportunityResponseDto[]> {
    const opps = await this.opportunityRepo.find({
      where: { organizationId, assignedToId: userId },
      order: { createdAt: 'DESC' },
    });

    return opps.map((opp) => this.toResponseDto(opp));
  }

  async getForecastSummary(organizationId: string): Promise<{
    totalValue: number;
    totalForecast: number;
    avgProbability: number;
    closedWon: number;
    closedLost: number;
  }> {
    const opps = await this.opportunityRepo.find({
      where: { organizationId },
    });

    const totalValue = opps.reduce((sum, opp) => sum + Number(opp.value), 0);
    const totalForecast = opps.reduce((sum, opp) => sum + Number(opp.forecastValue), 0);
    const avgProbability = opps.length > 0 ? opps.reduce((sum, opp) => sum + opp.probability, 0) / opps.length : 0;

    const closedWon = opps.filter((opp) => opp.stage === 'WON').length;
    const closedLost = opps.filter((opp) => opp.stage === 'LOST').length;

    return {
      totalValue,
      totalForecast,
      avgProbability,
      closedWon,
      closedLost,
    };
  }

  private toResponseDto(opp: Opportunity): OpportunityResponseDto {
    return {
      id: opp.id,
      name: opp.name,
      leadId: opp.leadId,
      contactId: opp.contactId,
      description: opp.description,
      stage: opp.stage,
      probability: opp.probability,
      value: opp.value,
      forecastValue: opp.forecastValue,
      priority: opp.priority,
      assignedToId: opp.assignedToId,
      expectedCloseDate: opp.expectedCloseDate,
      winReason: opp.winReason,
      lossReason: opp.lossReason,
      closedDate: opp.closedDate,
      tags: opp.tags || [],
      createdById: opp.createdById,
      createdAt: opp.createdAt,
      updatedAt: opp.updatedAt,
    };
  }
}
