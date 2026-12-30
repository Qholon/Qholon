import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateServiceDto {
  @IsString()
  name: string;

  @IsString()
  code: string;

  @IsString()
  category: string;

  @IsNumber()
  price: number;

  @IsEnum(['HOURLY', 'FIXED', 'RETAINER'])
  billingType: string;

  @IsEnum(['ACTIVE', 'DRAFT', 'INACTIVE'])
  status: string;

  @IsOptional()
  @IsString()
  owner?: string;

  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateServiceDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsNumber()
  price?: number;

  @IsOptional()
  @IsEnum(['HOURLY', 'FIXED', 'RETAINER'])
  billingType?: string;

  @IsOptional()
  @IsEnum(['ACTIVE', 'DRAFT', 'INACTIVE'])
  status?: string;

  @IsOptional()
  @IsString()
  owner?: string;

  @IsOptional()
  @IsString()
  description?: string;
}
