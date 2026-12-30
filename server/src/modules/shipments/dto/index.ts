import { IsArray, IsBoolean, IsDateString, IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateShipmentDto {
  @IsString()
  shipmentNumber: string;

  @IsString()
  originName: string;

  @IsString()
  destinationName: string;

  @IsOptional()
  @IsString()
  carrierName?: string;

  @IsOptional()
  @IsString()
  trackingNumber?: string;

  @IsOptional()
  @IsDateString()
  eta?: string;

  @IsOptional()
  @IsBoolean()
  temperatureControlled?: boolean;

  @IsOptional()
  @IsArray()
  lines?: any[];
}

export class UpdateShipmentStatusDto {
  @IsEnum(['PLANNED', 'PICKED_UP', 'IN_TRANSIT', 'DELAYED', 'DELIVERED', 'CANCELLED'])
  status: string;
}

export class CreateShipmentEventDto {
  @IsString()
  eventType: string;

  @IsOptional()
  @IsString()
  message?: string;

  @IsOptional()
  @IsNumber()
  latitude?: number;

  @IsOptional()
  @IsNumber()
  longitude?: number;

  @IsOptional()
  payload?: Record<string, any>;
}
