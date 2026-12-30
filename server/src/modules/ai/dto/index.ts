import { IsString, IsOptional, IsNumber, IsArray, IsDateString, IsJSON } from 'class-validator';

export class DemandForecastDto {
  @IsNumber()
  productId: string;

  @IsNumber()
  periodDays?: number; // 30, 60, 90 days ahead

  @IsOptional()
  @IsString()
  method?: string; // 'linear_regression', 'exponential_smoothing', 'moving_average'
}

export class ForecastResultDto {
  productId: string;
  productName: string;
  forecastedDemand: number;
  confidence: number; // 0-100%
  method: string;
  historicalData: number[];
  trend: string; // 'INCREASING', 'DECREASING', 'STABLE'
  seasonality: string; // 'HIGH', 'MEDIUM', 'LOW'
  forecastedDate: Date;
}

export class AnomalyDetectionDto {
  @IsString()
  entityType: string; // 'ORDER', 'INVOICE', 'DELIVERY', 'TRANSACTION'

  @IsOptional()
  @IsNumber()
  lookbackDays?: number; // Last N days to analyze
}

export class AnomalyAlertDto {
  id: string;
  entityType: string;
  entityId: string;
  anomalyType: string;
  severity: string; // 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'
  description: string;
  affectedMetric: string;
  expectedValue: number;
  actualValue: number;
  deviation: number; // percentage
  timestamp: Date;
  status: string; // 'OPEN', 'ACKNOWLEDGED', 'RESOLVED'
}

export class ContractAnalysisDto {
  @IsString()
  contractText: string;

  @IsOptional()
  @IsString()
  contractType?: string; // 'PURCHASE', 'SALES', 'SUPPLIER', 'CUSTOMER'
}

export class ContractInsightsDto {
  contractType: string;
  summary: string;
  keyTerms: Array<{
    term: string;
    value: string;
    importance: string; // 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'
  }>;
  dates: Array<{
    dateType: string; // 'EFFECTIVE', 'EXPIRATION', 'PAYMENT_DUE', etc
    date: string;
  }>;
  obligations: Array<{
    obligation: string;
    party: string;
    deadline?: string;
  }>;
  penalties: string[];
  paymentTerms: string;
  riskFactors: string[];
}

export class WeeklyReportDto {
  @IsOptional()
  @IsNumber()
  organizationId?: string;

  @IsDateString()
  startDate?: string;

  @IsDateString()
  endDate?: string;
}

export class WeeklyReportResultDto {
  reportDate: Date;
  period: {
    startDate: Date;
    endDate: Date;
  };
  productionStatus: {
    ordersProcessed: number;
    ordersCompleted: number;
    ordersDelayed: number;
    completionRate: number;
    delayRate: number;
  };
  supplierPerformance: {
    totalSuppliers: number;
    onTimeDelivery: number;
    qualityIssues: number;
    averageLeadTime: number;
    topPerformers: string[];
    needsAttention: string[];
  };
  cashFlow: {
    invoicesSent: number;
    paymentReceived: number;
    outstandingInvoices: number;
    outstandingAmount: number;
    averagePaymentTime: number;
    overdue: number;
  };
  inventory: {
    lowStockItems: number;
    outOfStockItems: number;
    movementValue: number;
    turnoverRate: number;
  };
  financialMetrics: {
    totalRevenue: number;
    totalCost: number;
    grossProfit: number;
    marginPercentage: number;
  };
  risks: Array<{
    type: string;
    description: string;
    impact: string;
    recommendation: string;
  }>;
}

export class RiskAssessmentDto {
  @IsOptional()
  @IsString()
  orderStatus?: string;

  @IsOptional()
  @IsString()
  supplierStatus?: string;

  @IsOptional()
  @IsString()
  inventoryLevel?: string;
}

export class RiskAssessmentResultDto {
  riskLevel: string; // 'LOW', 'MEDIUM', 'HIGH'
  score: number; // 0-100
  risks: Array<{
    type: string;
    probability: number; // 0-100
    impact: string;
    description: string;
  }>;
  recommendations: string[];
}

export class PredictiveAnalyticsDto {
  @IsOptional()
  @IsString()
  analysisType?: string; // 'CHURN', 'DEFAULT', 'GROWTH', 'SEASONAL'
}

export class InsightDto {
  id: string;
  type: string;
  title: string;
  description: string;
  impact: string; // 'POSITIVE', 'NEGATIVE', 'NEUTRAL'
  confidence: number; // 0-100
  actionable: boolean;
  recommendations: string[];
  createdAt: Date;
}
