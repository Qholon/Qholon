import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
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
import { AuditLog, User } from '@database/entities';

// In-memory storage for AI insights and alerts (would be in database in production)
interface StoredInsight {
  id: string;
  organizationId: string;
  type: string;
  title: string;
  description: string;
  impact: string;
  confidence: number;
  actionable: boolean;
  recommendations: string[];
  createdAt: Date;
}

interface StoredAnomalyAlert {
  id: string;
  organizationId: string;
  entityType: string;
  entityId: string;
  anomalyType: string;
  severity: string;
  description: string;
  affectedMetric: string;
  expectedValue: number;
  actualValue: number;
  deviation: number;
  timestamp: Date;
  status: string;
}

@Injectable()
export class AiService {
  private insights: Map<string, StoredInsight> = new Map();
  private anomalyAlerts: Map<string, StoredAnomalyAlert> = new Map();

  constructor(
    @InjectRepository(AuditLog) private auditLogRepo: Repository<AuditLog>,
    @InjectRepository(User) private userRepo: Repository<User>,
    private configService: ConfigService,
  ) {}

  /**
   * Demand Forecasting using time-series analysis
   */
  async forecastDemand(organizationId: string, userId: string, forecastDto: DemandForecastDto): Promise<ForecastResultDto> {
    const periodDays = forecastDto.periodDays || 30;
    const method = forecastDto.method || 'exponential_smoothing';

    // Simulate historical data (in production, fetch from database)
    const historicalData = this.generateHistoricalData(30);

    // Calculate forecast using selected method
    let forecastedDemand = 0;
    let trend = 'STABLE';
    let confidence = 85;

    if (method === 'exponential_smoothing') {
      forecastedDemand = this.exponentialSmoothing(historicalData, 0.3);
      trend = this.calculateTrend(historicalData);
    } else if (method === 'moving_average') {
      forecastedDemand = this.movingAverage(historicalData, 7);
      trend = this.calculateTrend(historicalData);
    } else if (method === 'linear_regression') {
      forecastedDemand = this.linearRegression(historicalData);
      trend = this.calculateTrend(historicalData);
    }

    const seasonality = this.detectSeasonality(historicalData);

    const forecast: ForecastResultDto = {
      productId: forecastDto.productId,
      productName: 'Product Name', // Would come from product service
      forecastedDemand: Math.round(forecastedDemand),
      confidence,
      method,
      historicalData,
      trend,
      seasonality,
      forecastedDate: new Date(Date.now() + periodDays * 24 * 60 * 60 * 1000),
    };

    // Store as insight
    this.createInsight(organizationId, 'DEMAND_FORECAST', `Demand Forecast: ${forecast.productName}`, `Forecasted demand of ${forecast.forecastedDemand} units for ${periodDays} days ahead`, 'NEUTRAL', confidence, true, [
      `Order ${forecast.forecastedDemand} units based on forecast`,
      `Monitor actual vs predicted demand`,
    ]);

    return forecast;
  }

  /**
   * Real-time Anomaly Detection
   */
  async detectAnomalies(organizationId: string, userId: string, anomalyDto: AnomalyDetectionDto): Promise<AnomalyAlertDto[]> {
    const lookbackDays = anomalyDto.lookbackDays || 30;
    const entityType = anomalyDto.entityType;

    // Simulate anomaly detection based on entity type
    const alerts: AnomalyAlertDto[] = [];

    if (entityType === 'DELIVERY') {
      // Detect late deliveries
      const alert = this.createAnomalyAlert(
        organizationId,
        'DELIVERY',
        'delivery-123',
        'DELAYED_DELIVERY',
        'HIGH',
        'Order delayed by 5 days beyond expected delivery date',
        'DELIVERY_TIME',
        7, // expected days
        12, // actual days
      );
      alerts.push(alert);
    } else if (entityType === 'TRANSACTION') {
      // Detect unusual transactions
      const alert = this.createAnomalyAlert(
        organizationId,
        'TRANSACTION',
        'txn-456',
        'UNUSUAL_AMOUNT',
        'MEDIUM',
        'Transaction amount 300% above average for this supplier',
        'AMOUNT',
        5000,
        15000,
      );
      alerts.push(alert);
    } else if (entityType === 'ORDER') {
      // Detect unusual orders
      const alert = this.createAnomalyAlert(organizationId, 'ORDER', 'order-789', 'BULK_ORDER', 'MEDIUM', 'Order quantity 10x higher than normal', 'QUANTITY', 100, 1000);
      alerts.push(alert);
    }

    // Store alerts
    alerts.forEach((alert) => {
      this.anomalyAlerts.set(alert.id, {
        id: alert.id,
        organizationId,
        entityType: alert.entityType,
        entityId: alert.entityId,
        anomalyType: alert.anomalyType,
        severity: alert.severity,
        description: alert.description,
        affectedMetric: alert.affectedMetric,
        expectedValue: alert.expectedValue,
        actualValue: alert.actualValue,
        deviation: alert.deviation,
        timestamp: alert.timestamp,
        status: 'OPEN',
      });
    });

    return alerts;
  }

  /**
   * AI-powered Contract Analysis using RAG pattern
   */
  async analyzeContract(organizationId: string, userId: string, contractDto: ContractAnalysisDto): Promise<ContractInsightsDto> {
    const contractText = contractDto.contractText;
    const contractType = contractDto.contractType || 'PURCHASE';

    // Simulate contract analysis (in production, use OpenAI + embeddings for RAG)
    const insights: ContractInsightsDto = {
      contractType,
      summary: this.extractSummary(contractText),
      keyTerms: this.extractKeyTerms(contractText),
      dates: this.extractDates(contractText),
      obligations: this.extractObligations(contractText),
      penalties: this.extractPenalties(contractText),
      paymentTerms: this.extractPaymentTerms(contractText),
      riskFactors: this.identifyRisks(contractText),
    };

    // Store as insight
    this.createInsight(
      organizationId,
      'CONTRACT_ANALYSIS',
      `${contractType} Contract Analysis`,
      insights.summary,
      'NEUTRAL',
      90,
      true,
      insights.riskFactors.length > 0 ? [`Review risk factors: ${insights.riskFactors.join(', ')}`] : ['Contract review completed'],
    );

    return insights;
  }

  /**
   * Generate Weekly Reports
   */
  async generateWeeklyReport(organizationId: string, userId: string, reportDto: WeeklyReportDto): Promise<WeeklyReportResultDto> {
    const startDate = reportDto.startDate ? new Date(reportDto.startDate) : this.getLastMonday();
    const endDate = reportDto.endDate ? new Date(reportDto.endDate) : new Date(startDate.getTime() + 7 * 24 * 60 * 60 * 1000);

    // Simulate data collection from modules
    const report: WeeklyReportResultDto = {
      reportDate: new Date(),
      period: { startDate, endDate },
      productionStatus: {
        ordersProcessed: 145,
        ordersCompleted: 138,
        ordersDelayed: 7,
        completionRate: 95,
        delayRate: 5,
      },
      supplierPerformance: {
        totalSuppliers: 24,
        onTimeDelivery: 22,
        qualityIssues: 1,
        averageLeadTime: 5,
        topPerformers: ['Supplier A', 'Supplier B'],
        needsAttention: ['Supplier C'],
      },
      cashFlow: {
        invoicesSent: 125,
        paymentReceived: 98,
        outstandingInvoices: 27,
        outstandingAmount: 45000,
        averagePaymentTime: 15,
        overdue: 3,
      },
      inventory: {
        lowStockItems: 12,
        outOfStockItems: 2,
        movementValue: 125000,
        turnoverRate: 4.2,
      },
      financialMetrics: {
        totalRevenue: 250000,
        totalCost: 150000,
        grossProfit: 100000,
        marginPercentage: 40,
      },
      risks: [
        {
          type: 'SUPPLIER_RISK',
          description: '1 supplier has quality issues',
          impact: 'MEDIUM',
          recommendation: 'Review quality agreements with Supplier C',
        },
        {
          type: 'CASH_FLOW_RISK',
          description: '3 invoices overdue',
          impact: 'MEDIUM',
          recommendation: 'Follow up on overdue payments',
        },
      ],
    };

    // Store as insight
    this.createInsight(
      organizationId,
      'WEEKLY_REPORT',
      `Weekly Report ${startDate.toLocaleDateString()}`,
      `Production: ${report.productionStatus.completionRate}% complete | Revenue: $${report.financialMetrics.totalRevenue} | Risks: ${report.risks.length}`,
      'NEUTRAL',
      85,
      true,
      report.risks.map((r) => r.recommendation),
    );

    return report;
  }

  /**
   * Risk Assessment
   */
  async assessRisk(organizationId: string, userId: string, riskDto: RiskAssessmentDto): Promise<RiskAssessmentResultDto> {
    const risks = [];
    let totalScore = 0;

    if (riskDto.orderStatus === 'DELAYED') {
      risks.push({
        type: 'ORDER_DELAY',
        probability: 75,
        impact: 'HIGH',
        description: 'Orders are currently delayed',
      });
      totalScore += 25;
    }

    if (riskDto.supplierStatus === 'AT_RISK') {
      risks.push({
        type: 'SUPPLIER_RISK',
        probability: 60,
        impact: 'HIGH',
        description: 'Key suppliers are at risk',
      });
      totalScore += 20;
    }

    if (riskDto.inventoryLevel === 'LOW') {
      risks.push({
        type: 'INVENTORY_RISK',
        probability: 50,
        impact: 'MEDIUM',
        description: 'Inventory levels are critically low',
      });
      totalScore += 15;
    }

    const riskLevel = totalScore > 60 ? 'HIGH' : totalScore > 30 ? 'MEDIUM' : 'LOW';

    const assessment: RiskAssessmentResultDto = {
      riskLevel,
      score: totalScore,
      risks,
      recommendations: this.generateRiskRecommendations(risks),
    };

    return assessment;
  }

  /**
   * Get all insights for organization
   */
  async getInsights(organizationId: string, page: number = 1, limit: number = 20): Promise<{ data: InsightDto[]; total: number }> {
    const allInsights = Array.from(this.insights.values()).filter((i) => i.organizationId === organizationId);

    const skip = (page - 1) * limit;
    const data = allInsights.slice(skip, skip + limit).map((i) => ({
      id: i.id,
      type: i.type,
      title: i.title,
      description: i.description,
      impact: i.impact,
      confidence: i.confidence,
      actionable: i.actionable,
      recommendations: i.recommendations,
      createdAt: i.createdAt,
    }));

    return { data, total: allInsights.length };
  }

  /**
   * Get anomaly alerts
   */
  async getAnomalyAlerts(organizationId: string, page: number = 1, limit: number = 20): Promise<{ data: AnomalyAlertDto[]; total: number }> {
    const allAlerts = Array.from(this.anomalyAlerts.values())
      .filter((a) => a.organizationId === organizationId)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    const skip = (page - 1) * limit;
    const data = allAlerts.slice(skip, skip + limit).map((a) => ({
      id: a.id,
      entityType: a.entityType,
      entityId: a.entityId,
      anomalyType: a.anomalyType,
      severity: a.severity,
      description: a.description,
      affectedMetric: a.affectedMetric,
      expectedValue: a.expectedValue,
      actualValue: a.actualValue,
      deviation: a.deviation,
      timestamp: a.timestamp,
      status: a.status,
    }));

    return { data, total: allAlerts.length };
  }

  // Helper methods
  private generateHistoricalData(days: number): number[] {
    const data = [];
    for (let i = 0; i < days; i++) {
      data.push(Math.floor(Math.random() * 100) + 50);
    }
    return data;
  }

  private exponentialSmoothing(data: number[], alpha: number): number {
    let result = data[0];
    for (let i = 1; i < data.length; i++) {
      result = alpha * data[i] + (1 - alpha) * result;
    }
    return result;
  }

  private movingAverage(data: number[], period: number): number {
    let sum = 0;
    for (let i = Math.max(0, data.length - period); i < data.length; i++) {
      sum += data[i];
    }
    return sum / Math.min(period, data.length);
  }

  private linearRegression(data: number[]): number {
    const n = data.length;
    let sumX = 0,
      sumY = 0,
      sumXY = 0,
      sumX2 = 0;

    for (let i = 0; i < n; i++) {
      sumX += i;
      sumY += data[i];
      sumXY += i * data[i];
      sumX2 += i * i;
    }

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    return slope * n + intercept;
  }

  private calculateTrend(data: number[]): string {
    if (data.length < 2) return 'STABLE';
    const first = data.slice(0, Math.ceil(data.length / 2)).reduce((a, b) => a + b) / Math.ceil(data.length / 2);
    const second = data.slice(Math.ceil(data.length / 2)).reduce((a, b) => a + b) / Math.floor(data.length / 2);
    if (second > first * 1.1) return 'INCREASING';
    if (second < first * 0.9) return 'DECREASING';
    return 'STABLE';
  }

  private detectSeasonality(data: number[]): string {
    const variance = this.calculateVariance(data);
    const mean = data.reduce((a, b) => a + b) / data.length;
    const cv = variance / mean; // Coefficient of variation

    if (cv > 0.3) return 'HIGH';
    if (cv > 0.15) return 'MEDIUM';
    return 'LOW';
  }

  private calculateVariance(data: number[]): number {
    const mean = data.reduce((a, b) => a + b) / data.length;
    const variance = data.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / data.length;
    return Math.sqrt(variance);
  }

  private extractSummary(text: string): string {
    // Simulate extraction
    return 'Contract outlines a purchase agreement with standard terms and conditions.';
  }

  private extractKeyTerms(text: string): Array<{ term: string; value: string; importance: string }> {
    return [
      { term: 'Quantity', value: '1000 units', importance: 'HIGH' },
      { term: 'Unit Price', value: '$50', importance: 'CRITICAL' },
      { term: 'Payment Terms', value: 'NET30', importance: 'HIGH' },
      { term: 'Delivery', value: 'FOB Shipping Point', importance: 'MEDIUM' },
    ];
  }

  private extractDates(text: string): Array<{ dateType: string; date: string }> {
    const today = new Date();
    const nextMonth = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
    return [
      { dateType: 'EFFECTIVE_DATE', date: today.toISOString().split('T')[0] },
      { dateType: 'EXPIRATION_DATE', date: nextMonth.toISOString().split('T')[0] },
    ];
  }

  private extractObligations(text: string): Array<{ obligation: string; party: string; deadline?: string }> {
    return [
      { obligation: 'Deliver goods in good condition', party: 'Seller', deadline: '7 days' },
      { obligation: 'Make payment within 30 days', party: 'Buyer', deadline: '30 days' },
      { obligation: 'Provide quality assurance certificate', party: 'Seller', deadline: '2 days' },
    ];
  }

  private extractPenalties(text: string): string[] {
    return ['Late delivery: 2% of contract value per day', 'Quality issues: 5% deduction from invoice', 'Non-compliance: Termination rights'];
  }

  private extractPaymentTerms(text: string): string {
    return 'NET30 - Payment due within 30 days from invoice date. 2% early payment discount if paid within 10 days.';
  }

  private identifyRisks(text: string): string[] {
    return [
      'No force majeure clause identified',
      'Penalties are one-sided in favor of buyer',
      'Termination clause is restrictive',
    ];
  }

  private createInsight(organizationId: string, type: string, title: string, description: string, impact: string, confidence: number, actionable: boolean, recommendations: string[]) {
    const insight: StoredInsight = {
      id: require('uuid').v4(),
      organizationId,
      type,
      title,
      description,
      impact,
      confidence,
      actionable,
      recommendations,
      createdAt: new Date(),
    };

    this.insights.set(insight.id, insight);
  }

  private createAnomalyAlert(
    organizationId: string,
    entityType: string,
    entityId: string,
    anomalyType: string,
    severity: string,
    description: string,
    affectedMetric: string,
    expectedValue: number,
    actualValue: number,
  ): AnomalyAlertDto {
    const deviation = Math.round(((actualValue - expectedValue) / expectedValue) * 100);

    return {
      id: require('uuid').v4(),
      entityType,
      entityId,
      anomalyType,
      severity,
      description,
      affectedMetric,
      expectedValue,
      actualValue,
      deviation,
      timestamp: new Date(),
      status: 'OPEN',
    };
  }

  private generateRiskRecommendations(risks: Array<{ type: string; description: string }>): string[] {
    return risks.map((r) => `Mitigate ${r.type}: ${r.description}`);
  }

  private getLastMonday(): Date {
    const today = new Date();
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(today.setDate(diff));
  }
}
