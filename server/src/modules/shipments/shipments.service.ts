import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog, Shipment, ShipmentEvent } from '@database/entities';
import { CreateShipmentDto, CreateShipmentEventDto, UpdateShipmentStatusDto } from './dto';

@Injectable()
export class ShipmentsService {
  constructor(
    @InjectRepository(Shipment)
    private shipmentsRepository: Repository<Shipment>,
    @InjectRepository(ShipmentEvent)
    private shipmentEventsRepository: Repository<ShipmentEvent>,
    @InjectRepository(AuditLog)
    private auditLogsRepository: Repository<AuditLog>,
  ) {}

  async create(organizationId: string, userId: string, dto: CreateShipmentDto) {
    const existing = await this.shipmentsRepository.findOne({ where: { shipmentNumber: dto.shipmentNumber } });
    if (existing) throw new BadRequestException('Shipment number already exists');
    const shipment = await this.shipmentsRepository.save({
      ...dto,
      eta: dto.eta ? new Date(dto.eta) : null,
      organizationId,
      createdById: userId,
      lines: dto.lines || [],
    });
    await this.auditLogsRepository.save({ organizationId, userId, entityType: 'Shipment', entityId: shipment.id, action: 'CREATE', newValues: shipment });
    return shipment;
  }

  findAll(organizationId: string) {
    return this.shipmentsRepository.find({ where: { organizationId }, order: { createdAt: 'DESC' } });
  }

  async findById(organizationId: string, id: string) {
    const shipment = await this.shipmentsRepository.findOne({ where: { id, organizationId } });
    if (!shipment) throw new NotFoundException('Shipment not found');
    return shipment;
  }

  async updateStatus(organizationId: string, userId: string, id: string, dto: UpdateShipmentStatusDto) {
    const shipment = await this.findById(organizationId, id);
    const oldValues = { status: shipment.status };
    shipment.status = dto.status;
    const updated = await this.shipmentsRepository.save(shipment);
    await this.shipmentEventsRepository.save({ organizationId, shipmentId: id, eventType: 'STATUS_CHANGED', message: `Status changed to ${dto.status}`, payload: dto });
    await this.auditLogsRepository.save({ organizationId, userId, entityType: 'Shipment', entityId: id, action: 'UPDATE_STATUS', oldValues, newValues: dto });
    return updated;
  }

  async addEvent(organizationId: string, userId: string, shipmentId: string, dto: CreateShipmentEventDto) {
    const shipment = await this.findById(organizationId, shipmentId);
    if (dto.latitude !== undefined) shipment.currentLatitude = dto.latitude;
    if (dto.longitude !== undefined) shipment.currentLongitude = dto.longitude;
    if (dto.eventType === 'DELAY_DETECTED') shipment.status = 'DELAYED';
    await this.shipmentsRepository.save(shipment);
    const event = await this.shipmentEventsRepository.save({ ...dto, organizationId, shipmentId, payload: dto.payload || {} });
    await this.auditLogsRepository.save({ organizationId, userId, entityType: 'ShipmentEvent', entityId: event.id, action: 'CREATE', newValues: event });
    return event;
  }

  getEvents(organizationId: string, shipmentId: string) {
    return this.shipmentEventsRepository.find({ where: { organizationId, shipmentId }, order: { createdAt: 'DESC' } });
  }
}
