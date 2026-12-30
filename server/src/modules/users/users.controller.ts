import { Controller, Get, Post, Put, Delete, Body, Param, Query, Request, HttpCode, HttpStatus, ForbiddenException } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto, UpdateUserDto, UpdateUserRoleDto, UserResponseDto, UpdatePasswordDto, DeactivateUserDto, UserFilterDto } from './dto';
import { UseJwtAuth } from '@common/decorators/auth.decorator';

@Controller('api/users')
@ApiTags('Users')
@ApiBearerAuth()
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Post()
  @UseJwtAuth()
  @ApiOperation({ summary: 'Create a new user' })
  @ApiResponse({ status: 201, description: 'User created successfully', type: UserResponseDto })
  @HttpCode(HttpStatus.CREATED)
  async create(@Request() req: any, @Body() createUserDto: CreateUserDto): Promise<UserResponseDto> {
    // Only ADMIN or SUPER_ADMIN can create users
    if (!['ADMIN', 'SUPER_ADMIN'].includes(req.user.role)) {
      throw new ForbiddenException('Only admins can create users');
    }

    return this.usersService.createUser(req.user.organizationId, req.user.id, createUserDto);
  }

  @Get()
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get all users in the organization' })
  @ApiResponse({ status: 200, description: 'Users retrieved successfully' })
  async findAll(
    @Request() req: any,
    @Query('search') search?: string,
    @Query('role') role?: string,
    @Query('isActive') isActive?: boolean,
    @Query('department') department?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ): Promise<{ data: UserResponseDto[]; total: number }> {
    const filterDto: UserFilterDto = {
      search,
      role,
      isActive,
      page,
      limit,
    };

    return this.usersService.findAll(req.user.organizationId, filterDto);
  }

  @Get('role/:role')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get users by role' })
  @ApiResponse({ status: 200, description: 'Users retrieved successfully' })
  async getByRole(@Request() req: any, @Param('role') role: string): Promise<UserResponseDto[]> {
    return this.usersService.getUsersByRole(req.user.organizationId, role);
  }

  @Get('department/:department')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get users by department' })
  @ApiResponse({ status: 200, description: 'Users retrieved successfully' })
  async getByDepartment(@Request() req: any, @Param('department') department: string): Promise<UserResponseDto[]> {
    return this.usersService.getUsersByDepartment(req.user.organizationId, department);
  }

  @Get('me')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'Current user profile retrieved', type: UserResponseDto })
  async getCurrentUser(@Request() req: any): Promise<UserResponseDto> {
    return this.usersService.findById(req.user.organizationId, req.user.id);
  }

  @Get(':id')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Get a user by ID' })
  @ApiResponse({ status: 200, description: 'User retrieved successfully', type: UserResponseDto })
  @ApiResponse({ status: 404, description: 'User not found' })
  async findById(@Request() req: any, @Param('id') id: string): Promise<UserResponseDto> {
    return this.usersService.findById(req.user.organizationId, id);
  }

  @Put(':id')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Update a user' })
  @ApiResponse({ status: 200, description: 'User updated successfully', type: UserResponseDto })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - insufficient permissions' })
  async update(@Request() req: any, @Param('id') id: string, @Body() updateUserDto: UpdateUserDto): Promise<UserResponseDto> {
    // Users can only update their own profile unless they're admin
    if (id !== req.user.id && !['ADMIN', 'SUPER_ADMIN'].includes(req.user.role)) {
      throw new ForbiddenException('Users can only update their own profile');
    }

    return this.usersService.update(req.user.organizationId, id, req.user.id, updateUserDto);
  }

  @Put(':id/role')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Update user role' })
  @ApiResponse({ status: 200, description: 'User role updated successfully', type: UserResponseDto })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - insufficient permissions' })
  async updateRole(@Request() req: any, @Param('id') id: string, @Body() updateRoleDto: UpdateUserRoleDto): Promise<UserResponseDto> {
    // Only ADMIN or SUPER_ADMIN can update roles
    if (!['ADMIN', 'SUPER_ADMIN'].includes(req.user.role)) {
      throw new ForbiddenException('Only admins can update user roles');
    }

    return this.usersService.updateRole(req.user.organizationId, id, req.user.id, updateRoleDto);
  }

  @Post(':id/password')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Update user password' })
  @ApiResponse({ status: 200, description: 'Password updated successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - users can only update their own password' })
  async updatePassword(@Request() req: any, @Param('id') id: string, @Body() updatePasswordDto: UpdatePasswordDto): Promise<{ message: string }> {
    // Users can only update their own password
    if (id !== req.user.id) {
      throw new ForbiddenException('Users can only update their own password');
    }

    await this.usersService.updatePassword(req.user.organizationId, id, updatePasswordDto);
    return { message: 'Password updated successfully' };
  }

  @Post(':id/deactivate')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Deactivate a user' })
  @ApiResponse({ status: 200, description: 'User deactivated successfully', type: UserResponseDto })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - insufficient permissions' })
  async deactivate(@Request() req: any, @Param('id') id: string, @Body() deactivateUserDto: DeactivateUserDto): Promise<UserResponseDto> {
    // Only ADMIN or SUPER_ADMIN can deactivate users
    if (!['ADMIN', 'SUPER_ADMIN'].includes(req.user.role)) {
      throw new ForbiddenException('Only admins can deactivate users');
    }

    return this.usersService.deactivateUser(req.user.organizationId, id, req.user.id, deactivateUserDto.reason);
  }

  @Post(':id/reactivate')
  @UseJwtAuth()
  @ApiOperation({ summary: 'Reactivate a user' })
  @ApiResponse({ status: 200, description: 'User reactivated successfully', type: UserResponseDto })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - insufficient permissions' })
  async reactivate(@Request() req: any, @Param('id') id: string): Promise<UserResponseDto> {
    // Only ADMIN or SUPER_ADMIN can reactivate users
    if (!['ADMIN', 'SUPER_ADMIN'].includes(req.user.role)) {
      throw new ForbiddenException('Only admins can reactivate users');
    }

    return this.usersService.reactivateUser(req.user.organizationId, id, req.user.id);
  }
}
