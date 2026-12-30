import { Controller, Get, Post, Put, Delete, Body, Param, Query, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { OpportunitiesService } from './opportunities.service';
import {
  CreateOpportunityDto,
  UpdateOpportunityDto,
  OpportunityResponseDto,
  OpportunityFilterDto,
  UpdateOpportunityStageDto,
  PipelineAnalyticsDto,
} from './dto';
import { UseJwtAuth } from '@common/decorators/auth.decorator';

@Controller('api/opportunities')
@ApiTags('Opportunities')
@ApiBearerAuth()
export class OpportunitiesController {
  constructor(private opportunitiesService: OpportunitiesService) {}

  @Post()
  @UseJwtAuth()
  @ApiOperation({ summary: 'Create a new opportunity' })
  @ApiResponse({ status: 201, description: 'Opportunity created successfully', type: OpportunityResponseDto })
  @HttpCode(HttpStatus.CREATED)
  async create(@Request() req: any, @Body() createOppDto: CreateOpportunityDto): Promise<OpportunityResponseDto> {
    return this.opportunitiesService.create(req.user.organizationId, req.user.id, createOppDto);
  }

  @Get()
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get all opportunities with filtering and pagination' })
  @ApiResponse({ status: 200, description: 'Opportunities retrieved successfully' })
  async findAll(
    @Request() req: any,
    @Query('search') search?: string,
    @Query('stage') stage?: string,
    @Query('assignedToId') assignedToId?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: 'ASC' | 'DESC',
  ): Promise<{ data: OpportunityResponseDto[]; total: number }> {
    const filterDto: OpportunityFilterDto = {
      search,
      stage,
      assignedToId,
      page,
      limit,
      sortBy,
      sortOrder,
    };

    return this.opportunitiesService.findAll(req.user.organizationId, filterDto);
  }

  @Get('analytics/pipeline')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get pipeline analytics by stage' })
  @ApiResponse({ status: 200, description: 'Pipeline analytics retrieved successfully' })
  async getPipelineAnalytics(@Request() req: any): Promise<PipelineAnalyticsDto[]> {
    return this.opportunitiesService.getPipelineAnalytics(req.user.organizationId);
  }

  @Get('analytics/forecast')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get forecast summary' })
  @ApiResponse({ status: 200, description: 'Forecast summary retrieved successfully' })
  async getForecastSummary(@Request() req: any): Promise<any> {
    return this.opportunitiesService.getForecastSummary(req.user.organizationId);
  }

  @Get('stage/:stage')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get opportunities by stage' })
  @ApiResponse({ status: 200, description: 'Opportunities retrieved successfully' })
  async getByStage(@Request() req: any, @Param('stage') stage: string): Promise<OpportunityResponseDto[]> {
    return this.opportunitiesService.getOpportunitiesByStage(req.user.organizationId, stage);
  }

  @Get('user/:userId')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get opportunities assigned to a user' })
  @ApiResponse({ status: 200, description: 'Opportunities retrieved successfully' })
  async getByUser(@Request() req: any, @Param('userId') userId: string): Promise<OpportunityResponseDto[]> {
    return this.opportunitiesService.getOpportunitiesByUser(req.user.organizationId, userId);
  }

  @Get(':id')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get a single opportunity by ID' })
  @ApiResponse({ status: 200, description: 'Opportunity retrieved successfully', type: OpportunityResponseDto })
  @ApiResponse({ status: 404, description: 'Opportunity not found' })
  async findById(@Request() req: any, @Param('id') id: string): Promise<OpportunityResponseDto> {
    return this.opportunitiesService.findById(req.user.organizationId, id);
  }

  @Put(':id')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Update an opportunity' })
  @ApiResponse({ status: 200, description: 'Opportunity updated successfully', type: OpportunityResponseDto })
  @ApiResponse({ status: 404, description: 'Opportunity not found' })
  async update(@Request() req: any, @Param('id') id: string, @Body() updateOppDto: UpdateOpportunityDto): Promise<OpportunityResponseDto> {
    return this.opportunitiesService.update(req.user.organizationId, id, req.user.id, updateOppDto);
  }

  @Put(':id/stage')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Update opportunity stage' })
  @ApiResponse({ status: 200, description: 'Opportunity stage updated successfully', type: OpportunityResponseDto })
  @ApiResponse({ status: 404, description: 'Opportunity not found' })
  async updateStage(
    @Request() req: any,
    @Param('id') id: string,
    @Body() updateStageDto: UpdateOpportunityStageDto,
  ): Promise<OpportunityResponseDto> {
    return this.opportunitiesService.updateStage(req.user.organizationId, id, req.user.id, updateStageDto);
  }

  @Delete(':id')
  @UseJwtAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete an opportunity' })
  @ApiResponse({ status: 204, description: 'Opportunity deleted successfully' })
  @ApiResponse({ status: 404, description: 'Opportunity not found' })
  async delete(@Request() req: any, @Param('id') id: string): Promise<void> {
    return this.opportunitiesService.delete(req.user.organizationId, id, req.user.id);
  }
}
