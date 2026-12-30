import { Controller, Get, Post, Body, Param, Query, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AiService } from './ai.service';
import {
  DemandForecastDto,
  ForecastResultDto,
  AnomalyDetectionDto,
  AnomalyAlertDto,
  ContractAnalysisDto,
  ContractInsightsDto,
  WeeklyReportDto,
  WeeklyReportResultDto,
  RiskAssessmentDto,
  RiskAssessmentResultDto,
  InsightDto,
} from './dto';
import { UseJwtAuth } from '@common/decorators/auth.decorator';

@Controller('api/ai')
@ApiTags('AI & Analytics')
@ApiBearerAuth()
export class AiController {
  constructor(private aiService: AiService) {}

  // Demand Forecasting
  @Post('forecast/demand')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Generate demand forecast for a product' })
  @ApiResponse({ status: 200, description: 'Forecast generated successfully', type: ForecastResultDto })
  @HttpCode(HttpStatus.OK)
  async forecastDemand(@Request() req: any, @Body() forecastDto: DemandForecastDto): Promise<ForecastResultDto> {
    return this.aiService.forecastDemand(req.user.organizationId, req.user.id, forecastDto);
  }

  // Anomaly Detection
  @Post('anomalies/detect')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Detect anomalies in orders, deliveries, or transactions' })
  @ApiResponse({ status: 200, description: 'Anomalies detected', type: [AnomalyAlertDto] })
  @HttpCode(HttpStatus.OK)
  async detectAnomalies(@Request() req: any, @Body() anomalyDto: AnomalyDetectionDto): Promise<AnomalyAlertDto[]> {
    return this.aiService.detectAnomalies(req.user.organizationId, req.user.id, anomalyDto);
  }

  @Get('anomalies')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get anomaly alerts' })
  @ApiResponse({ status: 200, description: 'Anomaly alerts retrieved' })
  async getAnomalyAlerts(@Request() req: any, @Query('page') page?: number, @Query('limit') limit?: number): Promise<{ data: AnomalyAlertDto[]; total: number }> {
    return this.aiService.getAnomalyAlerts(req.user.organizationId, page || 1, limit || 20);
  }

  // Contract Analysis
  @Post('contracts/analyze')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Analyze contract using RAG' })
  @ApiResponse({ status: 200, description: 'Contract analyzed successfully', type: ContractInsightsDto })
  @HttpCode(HttpStatus.OK)
  async analyzeContract(@Request() req: any, @Body() contractDto: ContractAnalysisDto): Promise<ContractInsightsDto> {
    return this.aiService.analyzeContract(req.user.organizationId, req.user.id, contractDto);
  }

  // Weekly Reports
  @Post('reports/weekly')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Generate weekly report on production, suppliers, cash flow' })
  @ApiResponse({ status: 200, description: 'Weekly report generated', type: WeeklyReportResultDto })
  @HttpCode(HttpStatus.OK)
  async generateWeeklyReport(@Request() req: any, @Body() reportDto: WeeklyReportDto): Promise<WeeklyReportResultDto> {
    return this.aiService.generateWeeklyReport(req.user.organizationId, req.user.id, reportDto);
  }

  // Risk Assessment
  @Post('risk/assess')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Assess business risk based on current metrics' })
  @ApiResponse({ status: 200, description: 'Risk assessment completed', type: RiskAssessmentResultDto })
  @HttpCode(HttpStatus.OK)
  async assessRisk(@Request() req: any, @Body() riskDto: RiskAssessmentDto): Promise<RiskAssessmentResultDto> {
    return this.aiService.assessRisk(req.user.organizationId, req.user.id, riskDto);
  }

  // Insights
  @Get('insights')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get AI-generated insights' })
  @ApiResponse({ status: 200, description: 'Insights retrieved' })
  async getInsights(
    @Request() req: any,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ): Promise<{ data: InsightDto[]; total: number }> {
    return this.aiService.getInsights(req.user.organizationId, page || 1, limit || 20);
  }

  @Get('insights/:id')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get specific insight' })
  @ApiResponse({ status: 200, description: 'Insight retrieved' })
  async getInsightById(@Request() req: any, @Param('id') id: string): Promise<{ message: string }> {
    // Placeholder - would fetch from database
    return { message: 'Insight details' };
  }
}
