import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog, WorkflowDefinition } from '@database/entities';
import { CreateWorkflowDefinitionDto, UpdateWorkflowDefinitionDto } from './dto';

@Injectable()
export class WorkflowsService {
  constructor(
    @InjectRepository(WorkflowDefinition)
    private workflowDefinitionsRepository: Repository<WorkflowDefinition>,
    @InjectRepository(AuditLog)
    private auditLogsRepository: Repository<AuditLog>,
  ) {}

  async create(organizationId: string, userId: string, dto: CreateWorkflowDefinitionDto) {
    const existing = await this.workflowDefinitionsRepository.findOne({
      where: { organizationId, key: dto.key, version: dto.version },
    });
    if (existing) throw new BadRequestException('Workflow key and version already exist');
    const workflow = await this.workflowDefinitionsRepository.save({ ...dto, organizationId, isActive: dto.isActive ?? true });
    await this.auditLogsRepository.save({ organizationId, userId, entityType: 'WorkflowDefinition', entityId: workflow.id, action: 'CREATE', newValues: workflow });
    return workflow;
  }

  findAll(organizationId: string) {
    return this.workflowDefinitionsRepository.find({ where: { organizationId }, order: { key: 'ASC', version: 'DESC' } });
  }

  async findById(organizationId: string, id: string) {
    const workflow = await this.workflowDefinitionsRepository.findOne({ where: { organizationId, id } });
    if (!workflow) throw new NotFoundException('Workflow definition not found');
    return workflow;
  }

  async update(organizationId: string, userId: string, id: string, dto: UpdateWorkflowDefinitionDto) {
    const workflow = await this.findById(organizationId, id);
    const oldValues = { ...workflow };
    const updated = await this.workflowDefinitionsRepository.save(this.workflowDefinitionsRepository.merge(workflow, dto));
    await this.auditLogsRepository.save({ organizationId, userId, entityType: 'WorkflowDefinition', entityId: id, action: 'UPDATE', oldValues, newValues: dto });
    return updated;
  }
}
