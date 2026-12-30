import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Put, Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { UseJwtAuth } from '@common/decorators/auth.decorator';
import { ContractsService } from './contracts.service';
import { CreateContractDto, CreateContractVersionDto, UpdateContractDto } from './dto';

interface RequestWithUser extends Request {
  user?: { id: string; organizationId: string; role: string };
}

@ApiTags('Contracts')
@UseJwtAuth()
@Controller('api/contracts')
export class ContractsController {
  constructor(private readonly contractsService: ContractsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Req() req: RequestWithUser, @Body() dto: CreateContractDto) {
    return this.contractsService.create(req.user.organizationId, req.user.id, dto);
  }

  @Get()
  findAll(@Req() req: RequestWithUser) {
    return this.contractsService.findAll(req.user.organizationId);
  }

  @Get(':id')
  findById(@Req() req: RequestWithUser, @Param('id') id: string) {
    return this.contractsService.findById(req.user.organizationId, id);
  }

  @Put(':id')
  update(@Req() req: RequestWithUser, @Param('id') id: string, @Body() dto: UpdateContractDto) {
    return this.contractsService.update(req.user.organizationId, req.user.id, id, dto);
  }

  @Post(':id/versions')
  createVersion(@Req() req: RequestWithUser, @Param('id') id: string, @Body() dto: CreateContractVersionDto) {
    return this.contractsService.createVersion(req.user.organizationId, req.user.id, id, dto);
  }

  @Get(':id/versions')
  getVersions(@Req() req: RequestWithUser, @Param('id') id: string) {
    return this.contractsService.getVersions(req.user.organizationId, id);
  }

  @Post(':id/submit-approval')
  submitForApproval(@Req() req: RequestWithUser, @Param('id') id: string) {
    return this.contractsService.submitForApproval(req.user.organizationId, req.user.id, id);
  }
}
