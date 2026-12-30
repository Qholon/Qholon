import { IsString, IsEmail, IsOptional, IsEnum, IsBoolean, IsObject, MinLength, IsInt } from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsString()
  firstName: string;

  @IsString()
  lastName: string;

  @IsEnum(['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'SALES', 'OPERATIONS', 'WAREHOUSE', 'FINANCE', 'SUPPORT', 'VIEWER'])
  role: string;

  @IsOptional()
  @IsString()
  phone?: string;
}

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  firstName?: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsEnum(['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'SALES', 'OPERATIONS', 'WAREHOUSE', 'FINANCE', 'SUPPORT', 'VIEWER'])
  role?: string;
}

export class UpdateUserRoleDto {
  @IsEnum(['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'SALES', 'OPERATIONS', 'WAREHOUSE', 'FINANCE', 'SUPPORT', 'VIEWER'])
  role: string;
}

export class UserResponseDto {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  role: string;
  phone: string;
  isActive: boolean;
  twoFaEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
  lastLogin?: Date;
}

export class UpdatePasswordDto {
  @IsString()
  @MinLength(8)
  newPassword: string;
}

export class DeactivateUserDto {
  @IsOptional()
  @IsString()
  reason?: string;
}

export class UserFilterDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'SALES', 'OPERATIONS', 'WAREHOUSE', 'FINANCE', 'SUPPORT', 'VIEWER'])
  role?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsInt()
  page?: number;

  @IsOptional()
  @IsInt()
  limit?: number;
}

export { IsInt } from 'class-validator';
