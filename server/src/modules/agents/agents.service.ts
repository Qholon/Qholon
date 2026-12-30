import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AgentTask, AuditLog } from '@database/entities';
import { CompleteAgentTaskDto, CreateAgentTaskDto } from './dto';

@Injectable()
export class AgentsService {
  constructor(
    @InjectRepository(AgentTask)
    private agentTasksRepository: Repository<AgentTask>,
    @InjectRepository(AuditLog)
    private auditLogsRepository: Repository<AuditLog>,
  ) {}

  async create(organizationId: string, userId: string, dto: CreateAgentTaskDto) {
    const task = await this.agentTasksRepository.save({
      ...dto,
      organizationId,
      createdById: userId,
      status: 'QUEUED',
    });
    await this.auditLogsRepository.save({ organizationId, userId, entityType: 'AgentTask', entityId: task.id, action: 'CREATE', newValues: task });
    return task;
  }

  findAll(organizationId: string) {
    return this.agentTasksRepository.find({ where: { organizationId }, order: { createdAt: 'DESC' } });
  }

  async findById(organizationId: string, id: string) {
    const task = await this.agentTasksRepository.findOne({ where: { organizationId, id } });
    if (!task) throw new NotFoundException('Agent task not found');
    return task;
  }

  async markRunning(organizationId: string, userId: string, id: string) {
    const task = await this.findById(organizationId, id);
    task.status = 'RUNNING';
    const updated = await this.agentTasksRepository.save(task);
    await this.auditLogsRepository.save({ organizationId, userId, entityType: 'AgentTask', entityId: id, action: 'RUNNING' });
    return updated;
  }

  async complete(organizationId: string, userId: string, id: string, dto: CompleteAgentTaskDto) {
    const task = await this.findById(organizationId, id);
    task.status = 'COMPLETED';
    task.output = dto.output;
    task.confidence = dto.confidence;
    const updated = await this.agentTasksRepository.save(task);
    await this.auditLogsRepository.save({ organizationId, userId, entityType: 'AgentTask', entityId: id, action: 'COMPLETE', newValues: dto });
    return updated;
  }
}
