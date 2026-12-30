import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Put, Query, Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { UseJwtAuth } from '@common/decorators/auth.decorator';
import { ServicesService } from './services.service';
import { CreateServiceDto, UpdateServiceDto } from './dto';

interface RequestWithUser extends Request {
  user?: { id: string; organizationId: string; role: string };
}

@ApiTags('Services')
@UseJwtAuth()
@Controller('api/services')
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Req() req: RequestWithUser, @Body() dto: CreateServiceDto) {
    return this.servicesService.create(req.user.organizationId, req.user.id, dto);
  }

  @Get()
  findAll(@Req() req: RequestWithUser, @Query('search') search?: string, @Query('status') status?: string) {
    return this.servicesService.findAll(req.user.organizationId, search, status);
  }

  @Get(':id')
  findById(@Req() req: RequestWithUser, @Param('id') id: string) {
    return this.servicesService.findById(req.user.organizationId, id);
  }

  @Put(':id')
  update(@Req() req: RequestWithUser, @Param('id') id: string, @Body() dto: UpdateServiceDto) {
    return this.servicesService.update(req.user.organizationId, req.user.id, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Req() req: RequestWithUser, @Param('id') id: string) {
    return this.servicesService.delete(req.user.organizationId, req.user.id, id);
  }
}
