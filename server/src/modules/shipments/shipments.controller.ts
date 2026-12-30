import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Put, Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { UseJwtAuth } from '@common/decorators/auth.decorator';
import { ShipmentsService } from './shipments.service';
import { CreateShipmentDto, CreateShipmentEventDto, UpdateShipmentStatusDto } from './dto';

interface RequestWithUser extends Request {
  user?: { id: string; organizationId: string; role: string };
}

@ApiTags('Shipments')
@UseJwtAuth()
@Controller('api/shipments')
export class ShipmentsController {
  constructor(private readonly shipmentsService: ShipmentsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Req() req: RequestWithUser, @Body() dto: CreateShipmentDto) {
    return this.shipmentsService.create(req.user.organizationId, req.user.id, dto);
  }

  @Get()
  findAll(@Req() req: RequestWithUser) {
    return this.shipmentsService.findAll(req.user.organizationId);
  }

  @Get(':id')
  findById(@Req() req: RequestWithUser, @Param('id') id: string) {
    return this.shipmentsService.findById(req.user.organizationId, id);
  }

  @Put(':id/status')
  updateStatus(@Req() req: RequestWithUser, @Param('id') id: string, @Body() dto: UpdateShipmentStatusDto) {
    return this.shipmentsService.updateStatus(req.user.organizationId, req.user.id, id, dto);
  }

  @Post(':id/events')
  addEvent(@Req() req: RequestWithUser, @Param('id') id: string, @Body() dto: CreateShipmentEventDto) {
    return this.shipmentsService.addEvent(req.user.organizationId, req.user.id, id, dto);
  }

  @Get(':id/events')
  getEvents(@Req() req: RequestWithUser, @Param('id') id: string) {
    return this.shipmentsService.getEvents(req.user.organizationId, id);
  }
}
