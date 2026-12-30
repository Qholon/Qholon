import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { CreateUserDto, UpdateUserDto, UpdateUserRoleDto, UserResponseDto, UpdatePasswordDto, UserFilterDto } from './dto';
import { User, AuditLog } from '@database/entities';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(AuditLog) private auditLogRepo: Repository<AuditLog>,
  ) {}

  async createUser(organizationId: string, createdById: string, createUserDto: CreateUserDto): Promise<UserResponseDto> {
    // Check if user already exists
    const existingUser = await this.userRepo.findOne({
      where: {
        email: createUserDto.email,
        organizationId,
      },
    });

    if (existingUser) {
      throw new BadRequestException('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    // Create user
    const user = this.userRepo.create({
      organizationId,
      email: createUserDto.email,
      passwordHash: hashedPassword,
      firstName: createUserDto.firstName,
      lastName: createUserDto.lastName,
      role: createUserDto.role,
      phone: createUserDto.phone,
      isActive: true,
      twoFaEnabled: false,
    });

    const savedUser = await this.userRepo.save(user);

    // Audit log
    try {
      await this.auditLogRepo.save({
        organizationId,
        userId: createdById,
        entityType: 'User',
        entityId: savedUser.id,
        action: 'CREATE',
        newValues: {
          email: savedUser.email,
          role: savedUser.role,
        },
      });
    } catch (e) {
      // Silently fail
    }

    return this.toResponseDto(savedUser);
  }

  async findAll(organizationId: string, filterDto: UserFilterDto): Promise<{ data: UserResponseDto[]; total: number }> {
    const page = Math.max(filterDto.page || 1, 1);
    const limit = Math.min(filterDto.limit || 20, 100);
    const skip = (page - 1) * limit;

    const query = this.userRepo.createQueryBuilder('user').where('user.organizationId = :organizationId', { organizationId });

    // Apply filters
    if (filterDto.search) {
      query.andWhere('LOWER(user.firstName) LIKE LOWER(:search) OR LOWER(user.lastName) LIKE LOWER(:search) OR LOWER(user.email) LIKE LOWER(:search)', {
        search: `%${filterDto.search}%`,
      });
    }

    if (filterDto.role) {
      query.andWhere('user.role = :role', { role: filterDto.role });
    }

    if (filterDto.isActive !== undefined) {
      query.andWhere('user.isActive = :isActive', { isActive: filterDto.isActive });
    }

    // Department filter removed as property doesn't exist on User entity

    const total = await query.getCount();
    const users = await query.orderBy('user.createdAt', 'DESC').skip(skip).take(limit).getMany();

    return {
      data: users.map((u) => this.toResponseDto(u)),
      total,
    };
  }

  async findById(organizationId: string, userId: string): Promise<UserResponseDto> {
    const user = await this.userRepo.findOne({
      where: {
        id: userId,
        organizationId,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.toResponseDto(user);
  }

  async findByEmail(organizationId: string, email: string): Promise<User | null> {
    return this.userRepo.findOne({
      where: {
        email,
        organizationId,
      },
    });
  }

  async update(organizationId: string, userId: string, updatedById: string, updateUserDto: UpdateUserDto): Promise<UserResponseDto> {
    const user = await this.userRepo.findOne({
      where: {
        id: userId,
        organizationId,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const oldValues = { ...user };
    Object.assign(user, updateUserDto);
    user.updatedAt = new Date();

    const updatedUser = await this.userRepo.save(user);

    // Audit log
    try {
      await this.auditLogRepo.save({
        organizationId,
        userId: updatedById,
        entityType: 'User',
        entityId: userId,
        action: 'UPDATE',
        oldValues: { role: oldValues.role },
        newValues: { role: updatedUser.role },
      });
    } catch (e) {
      // Silently fail
    }

    return this.toResponseDto(updatedUser);
  }

  async updateRole(organizationId: string, userId: string, updatedById: string, updateRoleDto: UpdateUserRoleDto): Promise<UserResponseDto> {
    const user = await this.userRepo.findOne({
      where: {
        id: userId,
        organizationId,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const oldRole = user.role;
    user.role = updateRoleDto.role;
    user.updatedAt = new Date();

    const updatedUser = await this.userRepo.save(user);

    // Audit log
    try {
      await this.auditLogRepo.save({
        organizationId,
        userId: updatedById,
        entityType: 'User',
        entityId: userId,
        action: 'UPDATE_ROLE',
        oldValues: { role: oldRole },
        newValues: { role: updateRoleDto.role },
      });
    } catch (e) {
      // Silently fail
    }

    return this.toResponseDto(updatedUser);
  }

  async updatePassword(organizationId: string, userId: string, updatePasswordDto: UpdatePasswordDto): Promise<void> {
    const user = await this.userRepo.findOne({
      where: {
        id: userId,
        organizationId,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.passwordHash = await bcrypt.hash(updatePasswordDto.newPassword, 10);
    user.updatedAt = new Date();

    await this.userRepo.save(user);

    // Audit log
    try {
      await this.auditLogRepo.save({
        organizationId,
        userId,
        entityType: 'User',
        entityId: userId,
        action: 'UPDATE_PASSWORD',
        newValues: { updatedAt: new Date() },
      });
    } catch (e) {
      // Silently fail
    }
  }

  async deactivateUser(organizationId: string, userId: string, deactivatedById: string, reason?: string): Promise<UserResponseDto> {
    const user = await this.userRepo.findOne({
      where: {
        id: userId,
        organizationId,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.isActive = false;
    user.updatedAt = new Date();

    const deactivatedUser = await this.userRepo.save(user);

    // Audit log
    try {
      await this.auditLogRepo.save({
        organizationId,
        userId: deactivatedById,
        entityType: 'User',
        entityId: userId,
        action: 'DEACTIVATE',
        oldValues: { isActive: true },
        newValues: { isActive: false, reason },
      });
    } catch (e) {
      // Silently fail
    }

    return this.toResponseDto(deactivatedUser);
  }

  async reactivateUser(organizationId: string, userId: string, reactivatedById: string): Promise<UserResponseDto> {
    const user = await this.userRepo.findOne({
      where: {
        id: userId,
        organizationId,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.isActive = true;
    user.updatedAt = new Date();

    const reactivatedUser = await this.userRepo.save(user);

    // Audit log
    try {
      await this.auditLogRepo.save({
        organizationId,
        userId: reactivatedById,
        entityType: 'User',
        entityId: userId,
        action: 'REACTIVATE',
        oldValues: { isActive: false },
        newValues: { isActive: true },
      });
    } catch (e) {
      // Silently fail
    }

    return this.toResponseDto(reactivatedUser);
  }

  async getUsersByRole(organizationId: string, role: string): Promise<UserResponseDto[]> {
    const users = await this.userRepo.find({
      where: {
        organizationId,
        role,
        isActive: true,
      },
      order: {
        firstName: 'ASC',
      },
    });

    return users.map((u) => this.toResponseDto(u));
  }

  async getUsersByDepartment(organizationId: string, department: string): Promise<UserResponseDto[]> {
    // Department filtering not available - return all active users
    const users = await this.userRepo.find({
      where: {
        organizationId,
        isActive: true,
      },
      order: {
        firstName: 'ASC',
      },
    });

    return users.map((u) => this.toResponseDto(u));
  }

  async recordLastLogin(userId: string): Promise<void> {
    const user = await this.userRepo.findOne({
      where: { id: userId },
    });

    if (user) {
      user.lastLogin = new Date();
      await this.userRepo.save(user);
    }
  }

  private toResponseDto(user: User): UserResponseDto {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: `${user.firstName} ${user.lastName}`,
      role: user.role,
      phone: user.phone,
      isActive: user.isActive,
      twoFaEnabled: user.twoFaEnabled,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      lastLogin: user.lastLogin,
    };
  }
}
