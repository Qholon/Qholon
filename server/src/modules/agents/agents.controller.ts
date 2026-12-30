import { Body, Controller, Get, Param, Post, Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { UseJwtAuth } from '@common/decorators/auth.decorator';
import { AgentsService } from './agents.service';
import { CompleteAgentTaskDto, CreateAgentTaskDto } from './dto';

interface RequestWithUser extends Request {
  user?: { id: string; organizationId: string; role: string };
}

@ApiTags('Agents')
@UseJwtAuth()
@Controller('api/agent-tasks')
export class AgentsController {
  constructor(private readonly agentsService: AgentsService) {}

  @Post()
  create(@Req() req: RequestWithUser, @Body() dto: CreateAgentTaskDto) {
    return this.agentsService.create(req.user.organizationId, req.user.id, dto);
  }

  @Get()
  findAll(@Req() req: RequestWithUser) {
    return this.agentsService.findAll(req.user.organizationId);
  }

  @Get(':id')
  findById(@Req() req: RequestWithUser, @Param('id') id: string) {
    return this.agentsService.findById(req.user.organizationId, id);
  }

  @Post(':id/running')
  markRunning(@Req() req: RequestWithUser, @Param('id') id: string) {
    return this.agentsService.markRunning(req.user.organizationId, req.user.id, id);
  }

  @Post(':id/complete')
  complete(@Req() req: RequestWithUser, @Param('id') id: string, @Body() dto: CompleteAgentTaskDto) {
    return this.agentsService.complete(req.user.organizationId, req.user.id, id, dto);
  }
}
