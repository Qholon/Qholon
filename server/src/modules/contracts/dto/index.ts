import { IsArray, IsBoolean, IsDateString, IsEnum, IsNumber, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateContractDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsUUID()
  counterpartyId?: string;

  @IsEnum(['MSA', 'NDA', 'SOW', 'PO_TERMS', 'SUPPLIER_AGREEMENT', 'SERVICE_AGREEMENT'])
  type: string;

  @IsOptional()
  @IsNumber()
  value?: number;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @IsDateString()
  effectiveDate?: string;

  @IsOptional()
  @IsDateString()
  expirationDate?: string;

  @IsOptional()
  @IsBoolean()
  autoRenew?: boolean;

  @IsOptional()
  @IsArray()
  clauseFlags?: string[];

  @IsOptional()
  @IsString()
  body?: string;
}

export class UpdateContractDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsEnum(['DRAFT', 'REVIEW', 'APPROVAL', 'SIGNING', 'ACTIVE', 'EXPIRED', 'TERMINATED'])
  status?: string;

  @IsOptional()
  @IsNumber()
  value?: number;

  @IsOptional()
  @IsNumber()
  riskScore?: number;
}

export class CreateContractVersionDto {
  @IsString()
  body: string;

  @IsOptional()
  @IsArray()
  redlines?: any[];
}
