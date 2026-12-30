import { IsString, IsEmail, IsOptional, IsInt, IsUUID, IsArray, IsDateString, IsNumber, IsEnum } from 'class-validator';

export class CreateLeadDto {
  @IsString()
  firstName: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  companyName?: string;

  @IsOptional()
  @IsString()
  jobTitle?: string;

  @IsOptional()
  @IsString()
  industry?: string;

  @IsOptional()
  @IsEnum(['WEBSITE', 'PHONE_CALL', 'EMAIL', 'TRADE_SHOW', 'REFERRAL', 'SOCIAL_MEDIA', 'ADVERTISING', 'INBOUND', 'OTHER'])
  leadSource?: string;

  @IsOptional()
  @IsNumber()
  estimatedValue?: number;

  @IsOptional()
  @IsString()
  priority?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsArray()
  tags?: string[];

  @IsOptional()
  @IsUUID()
  assignedToId?: string;

  @IsOptional()
  @IsDateString()
  followUpDate?: string;
}

export class UpdateLeadDto {
  @IsOptional()
  @IsString()
  firstName?: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  companyName?: string;

  @IsOptional()
  @IsString()
  jobTitle?: string;

  @IsOptional()
  @IsString()
  industry?: string;

  @IsOptional()
  @IsEnum(['WEBSITE', 'PHONE_CALL', 'EMAIL', 'TRADE_SHOW', 'REFERRAL', 'SOCIAL_MEDIA', 'ADVERTISING', 'INBOUND', 'OTHER'])
  leadSource?: string;

  @IsOptional()
  @IsEnum(['NEW', 'CONTACTED', 'QUALIFIED', 'CONVERTED', 'NOT_QUALIFIED', 'NURTURING'])
  status?: string;

  @IsOptional()
  @IsInt()
  leadScore?: number;

  @IsOptional()
  @IsNumber()
  estimatedValue?: number;

  @IsOptional()
  @IsString()
  priority?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsArray()
  tags?: string[];

  @IsOptional()
  @IsUUID()
  assignedToId?: string;

  @IsOptional()
  @IsDateString()
  followUpDate?: string;
}

export class LeadResponseDto {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  companyName: string;
  jobTitle: string;
  industry: string;
  leadSource: string;
  status: string;
  leadScore: number;
  assignedToId: string;
  estimatedValue: number;
  priority: string;
  notes: string;
  tags: string[];
  followUpDate: Date;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
}

export class LeadFilterDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(['NEW', 'CONTACTED', 'QUALIFIED', 'CONVERTED', 'NOT_QUALIFIED', 'NURTURING'])
  status?: string;

  @IsOptional()
  @IsEnum(['WEBSITE', 'PHONE_CALL', 'EMAIL', 'TRADE_SHOW', 'REFERRAL', 'SOCIAL_MEDIA', 'ADVERTISING', 'INBOUND', 'OTHER'])
  leadSource?: string;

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

export class ConvertLeadToOpportunityDto {
  @IsString()
  opportunityName: string;

  @IsOptional()
  @IsString()
  stage?: string;

  @IsOptional()
  @IsNumber()
  probability?: number;

  @IsOptional()
  @IsNumber()
  value?: number;
}
