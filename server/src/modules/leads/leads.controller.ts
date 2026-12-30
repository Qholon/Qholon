import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { LeadsService } from './leads.service';
import { CreateLeadDto, UpdateLeadDto, LeadResponseDto, LeadFilterDto, ConvertLeadToOpportunityDto } from './dto';
import { UseJwtAuth } from '@common/decorators/auth.decorator';

@Controller('api/leads')
@ApiTags('Leads')
@ApiBearerAuth()
export class LeadsController {
  constructor(private leadsService: LeadsService) {}

  @Post()
  @UseJwtAuth()
  @ApiOperation({ summary: 'Create a new lead' })
  @ApiResponse({ status: 201, description: 'Lead created successfully', type: LeadResponseDto })
  @ApiResponse({ status: 400, description: 'Validation failed' })
  @HttpCode(HttpStatus.CREATED)
  async create(@Request() req: any, @Body() createLeadDto: CreateLeadDto): Promise<LeadResponseDto> {
    return this.leadsService.create(req.user.organizationId, req.user.id, createLeadDto);
  }

  @Get()
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get all leads with filtering and pagination' })
  @ApiResponse({ status: 200, description: 'Leads retrieved successfully' })
  async findAll(
    @Request() req: any,
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('leadSource') leadSource?: string,
    @Query('assignedToId') assignedToId?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: 'ASC' | 'DESC',
  ): Promise<{ data: LeadResponseDto[]; total: number }> {
    const filterDto: LeadFilterDto = {
      search,
      status,
      leadSource,
      assignedToId,
      page,
      limit,
      sortBy,
      sortOrder,
    };

    return this.leadsService.findAll(req.user.organizationId, filterDto);
  }

  @Get('source/:leadSource')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get leads by source' })
  @ApiResponse({ status: 200, description: 'Leads retrieved successfully' })
  async getBySource(@Request() req: any, @Param('leadSource') leadSource: string): Promise<LeadResponseDto[]> {
    return this.leadsService.getLeadsBySource(req.user.organizationId, leadSource);
  }

  @Get('status/:status')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get leads by status' })
  @ApiResponse({ status: 200, description: 'Leads retrieved successfully' })
  async getByStatus(@Request() req: any, @Param('status') status: string): Promise<LeadResponseDto[]> {
    return this.leadsService.getLeadsByStatus(req.user.organizationId, status);
  }

  @Get('tags/:tag')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get leads by tag' })
  @ApiResponse({ status: 200, description: 'Leads retrieved successfully' })
  async getByTag(@Request() req: any, @Param('tag') tag: string): Promise<LeadResponseDto[]> {
    return this.leadsService.getLeadsByTag(req.user.organizationId, tag);
  }

  @Get(':id')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get a single lead by ID' })
  @ApiResponse({ status: 200, description: 'Lead retrieved successfully', type: LeadResponseDto })
  @ApiResponse({ status: 404, description: 'Lead not found' })
  async findById(@Request() req: any, @Param('id') id: string): Promise<LeadResponseDto> {
    return this.leadsService.findById(req.user.organizationId, id);
  }

  @Put(':id')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Update a lead' })
  @ApiResponse({ status: 200, description: 'Lead updated successfully', type: LeadResponseDto })
  @ApiResponse({ status: 404, description: 'Lead not found' })
  async update(@Request() req: any, @Param('id') id: string, @Body() updateLeadDto: UpdateLeadDto): Promise<LeadResponseDto> {
    return this.leadsService.update(req.user.organizationId, id, req.user.id, updateLeadDto);
  }

  @Delete(':id')
  @UseJwtAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a lead' })
  @ApiResponse({ status: 204, description: 'Lead deleted successfully' })
  @ApiResponse({ status: 404, description: 'Lead not found' })
  async delete(@Request() req: any, @Param('id') id: string): Promise<void> {
    return this.leadsService.delete(req.user.organizationId, id, req.user.id);
  }

  @Put(':id/status')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Update lead status' })
  @ApiResponse({ status: 200, description: 'Lead status updated successfully', type: LeadResponseDto })
  @ApiResponse({ status: 404, description: 'Lead not found' })
  async updateStatus(
    @Request() req: any,
    @Param('id') id: string,
    @Body('status') status: string,
  ): Promise<LeadResponseDto> {
    return this.leadsService.updateStatus(req.user.organizationId, id, req.user.id, status);
  }

  @Put(':id/assign')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Assign lead to a user' })
  @ApiResponse({ status: 200, description: 'Lead assigned successfully', type: LeadResponseDto })
  @ApiResponse({ status: 404, description: 'Lead or user not found' })
  async assignLead(
    @Request() req: any,
    @Param('id') id: string,
    @Body('assignedToId') assignedToId: string,
  ): Promise<LeadResponseDto> {
    return this.leadsService.assignLead(req.user.organizationId, id, req.user.id, assignedToId);
  }

  @Put(':id/score')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Update lead score' })
  @ApiResponse({ status: 200, description: 'Lead score updated successfully', type: LeadResponseDto })
  @ApiResponse({ status: 404, description: 'Lead not found' })
  async updateScore(
    @Request() req: any,
    @Param('id') id: string,
    @Body('leadScore') leadScore: number,
  ): Promise<LeadResponseDto> {
    return this.leadsService.updateLeadScore(req.user.organizationId, id, req.user.id, leadScore);
  }

  @Post(':id/convert-to-opportunity')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Convert lead to opportunity' })
  @ApiResponse({ status: 200, description: 'Lead converted to opportunity' })
  @ApiResponse({ status: 404, description: 'Lead not found' })
  async convertToOpportunity(
    @Request() req: any,
    @Param('id') id: string,
    @Body() convertDto: ConvertLeadToOpportunityDto,
  ): Promise<{ message: string; opportunityId?: string }> {
    // TODO: Implement opportunity creation logic
    // For now, just return success message
    const lead = await this.leadsService.findById(req.user.organizationId, id);
    const updatedLead = await this.leadsService.updateStatus(req.user.organizationId, id, req.user.id, 'CONVERTED');
    return {
      message: `Lead ${id} converted to opportunity`,
      opportunityId: id, // Will be replaced with actual opportunity ID when implemented
    };
  }
}
