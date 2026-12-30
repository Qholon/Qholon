import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Put, Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { UseJwtAuth } from '@common/decorators/auth.decorator';
import { WorkflowsService } from './workflows.service';
import { CreateWorkflowDefinitionDto, UpdateWorkflowDefinitionDto } from './dto';

interface RequestWithUser extends Request {
  user?: { id: string; organizationId: string; role: string };
}

@ApiTags('Workflows')
@UseJwtAuth()
@Controller('api/workflows')
export class WorkflowsController {
  constructor(private readonly workflowsService: WorkflowsService) {}

  @Post('definitions')
  @HttpCode(HttpStatus.CREATED)
  create(@Req() req: RequestWithUser, @Body() dto: CreateWorkflowDefinitionDto) {
    return this.workflowsService.create(req.user.organizationId, req.user.id, dto);
  }

  @Get('definitions')
  findAll(@Req() req: RequestWithUser) {
    return this.workflowsService.findAll(req.user.organizationId);
  }

  @Get('definitions/:id')
  findById(@Req() req: RequestWithUser, @Param('id') id: string) {
    return this.workflowsService.findById(req.user.organizationId, id);
  }

  @Put('definitions/:id')
  update(@Req() req: RequestWithUser, @Param('id') id: string, @Body() dto: UpdateWorkflowDefinitionDto) {
    return this.workflowsService.update(req.user.organizationId, req.user.id, id, dto);
  }
}
