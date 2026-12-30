import { IsBoolean, IsInt, IsObject, IsOptional, IsString } from 'class-validator';

export class CreateWorkflowDefinitionDto {
  @IsString()
  key: string;

  @IsInt()
  version: number;

  @IsString()
  trigger: string;

  @IsObject()
  definition: Record<string, any>;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateWorkflowDefinitionDto {
  @IsOptional()
  @IsString()
  trigger?: string;

  @IsOptional()
  @IsObject()
  definition?: Record<string, any>;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
