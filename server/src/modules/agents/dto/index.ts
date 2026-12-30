import { IsEnum, IsObject, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateAgentTaskDto {
  @IsEnum([
    'CONTRACT_ASSISTANT',
    'NEGOTIATION_AGENT',
    'RENEWAL_BOT',
    'DELIVERY_EXCEPTION_HANDLER',
    'ETA_PREDICTOR',
    'SUPPLIER_RISK_SCORER',
    'PRODUCTION_OPTIMIZER',
    'SUPPORT_CHATBOT',
  ])
  agentType: string;

  @IsOptional()
  @IsString()
  entityType?: string;

  @IsOptional()
  @IsUUID()
  entityId?: string;

  @IsObject()
  input: Record<string, any>;

  @IsOptional()
  @IsString()
  promptVersion?: string;
}

export class CompleteAgentTaskDto {
  @IsObject()
  output: Record<string, any>;

  @IsOptional()
  confidence?: number;
}
