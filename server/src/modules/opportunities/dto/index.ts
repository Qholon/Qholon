import { IsString, IsOptional, IsInt, IsUUID, IsArray, IsDateString, IsNumber, IsEnum, Min, Max } from 'class-validator';

export class CreateOpportunityDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsUUID()
  leadId?: string;

  @IsOptional()
  @IsUUID()
  contactId?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(['PROSPECT', 'QUALIFICATION', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST'])
  stage?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  probability?: number;

  @IsNumber()
  value: number;

  @IsOptional()
  @IsString()
  priority?: string;

  @IsOptional()
  @IsUUID()
  assignedToId?: string;

  @IsOptional()
  @IsDateString()
  expectedCloseDate?: string;

  @IsOptional()
  @IsArray()
  tags?: string[];
}

export class UpdateOpportunityDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(['PROSPECT', 'QUALIFICATION', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST'])
  stage?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  probability?: number;

  @IsOptional()
  @IsNumber()
  value?: number;

  @IsOptional()
  @IsString()
  priority?: string;

  @IsOptional()
  @IsUUID()
  assignedToId?: string;

  @IsOptional()
  @IsDateString()
  expectedCloseDate?: string;

  @IsOptional()
  @IsArray()
  tags?: string[];
}

export class OpportunityResponseDto {
  id: string;
  name: string;
  leadId: string;
  contactId: string;
  description: string;
  stage: string;
  probability: number;
  value: number;
  forecastValue: number;
  priority: string;
  assignedToId: string;
  expectedCloseDate: Date;
  winReason: string;
  lossReason: string;
  closedDate: Date;
  tags: string[];
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
}

export class OpportunityFilterDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(['PROSPECT', 'QUALIFICATION', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST'])
  stage?: string;

  @IsOptional()
  @IsUUID()
  assignedToId?: string;

  @IsOptional()
  @IsInt()
  page?: number;

  @IsOptional()
  @IsInt()
  limit?: number;

  @IsOptional()
  @IsString()
  sortBy?: string;

  @IsOptional()
  @IsString()
  sortOrder?: 'ASC' | 'DESC';
}

export class UpdateOpportunityStageDto {
  @IsEnum(['PROSPECT', 'QUALIFICATION', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST'])
  stage: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  probability?: number;

  @IsOptional()
  @IsString()
  winReason?: string;

  @IsOptional()
  @IsString()
  lossReason?: string;
}

export class PipelineAnalyticsDto {
  stage: string;
  count: number;
  totalValue: number;
  avgProbability: number;
  forecastValue: number;
}
