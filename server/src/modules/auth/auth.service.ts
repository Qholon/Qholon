import { Injectable, BadRequestException, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { User, Organization, AuditLog } from '@database/entities';
import { LoginDto, RegisterDto, AuthResponseDto, ChangePasswordDto, RequestPasswordResetDto, ResetPasswordDto } from './dto';
import { ConfigService } from '@nestjs/config';
import { PasswordValidationService } from '@common/services/password-validation.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Organization)
    private organizationsRepository: Repository<Organization>,
    @InjectRepository(AuditLog)
    private auditLogsRepository: Repository<AuditLog>,
    private jwtService: JwtService,
    private configService: ConfigService,
    private passwordValidationService: PasswordValidationService,
  ) {}

  async register(registerDto: RegisterDto): Promise<AuthResponseDto> {
    // Validate password strength
    this.passwordValidationService.validateOrThrow(registerDto.password);

    // Check if organization slug already exists
    const existingOrg = await this.organizationsRepository.findOne({
      where: { slug: registerDto.organizationSlug },
    });

    if (existingOrg) {
      throw new ConflictException('Organization slug already taken');
    }

    // Check if email already exists
    const existingUser = await this.usersRepository.findOne({
      where: { email: registerDto.email },
    });

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    // Create organization
    const organization = this.organizationsRepository.create({
      name: registerDto.organizationName,
      slug: registerDto.organizationSlug,
      timezone: 'UTC',
    });

    const savedOrg = await this.organizationsRepository.save(organization);

    // Hash password with secure settings
    const passwordHash = await bcrypt.hash(registerDto.password, 12);

    // Create user as SUPER_ADMIN for first user
    const user = this.usersRepository.create({
      organizationId: savedOrg.id,
      email: registerDto.email,
      passwordHash,
      firstName: registerDto.firstName,
      lastName: registerDto.lastName,
      phone: registerDto.phone,
      role: 'SUPER_ADMIN',
      isVerified: true, // Auto-verify first user
    });

    const savedUser = await this.usersRepository.save(user);

    // Log the registration
    await this.auditLogsRepository.save({
      organizationId: savedOrg.id,
      userId: savedUser.id,
      entityType: 'User',
      entityId: savedUser.id,
      action: 'REGISTER',
      newValues: {
        email: savedUser.email,
        firstName: savedUser.firstName,
        lastName: savedUser.lastName,
      },
    });

    return this.generateAuthResponse(savedUser);
  }

  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    const user = await this.usersRepository.findOne({
      where: { email: loginDto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('User account is disabled');
    }

    // Verify password
    const passwordValid = await bcrypt.compare(loginDto.password, user.passwordHash);

    if (!passwordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Update last login
    user.lastLogin = new Date();
    user.loginCount++;
    await this.usersRepository.save(user);

    // Log the login
    await this.auditLogsRepository.save({
      organizationId: user.organizationId,
      userId: user.id,
      entityType: 'User',
      entityId: user.id,
      action: 'LOGIN',
    });

    return this.generateAuthResponse(user);
  }

  async validateToken(token: string) {
    try {
      return this.jwtService.verify(token);
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }

  async refreshToken(refreshToken: string): Promise<AuthResponseDto> {
    try {
      const decoded = this.jwtService.verify(refreshToken, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
      });

      const user = await this.usersRepository.findOne({
        where: { id: decoded.sub },
      });

      if (!user || !user.isActive) {
        throw new UnauthorizedException('User not found or inactive');
      }

      return this.generateAuthResponse(user);
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async changePassword(userId: string, changePasswordDto: ChangePasswordDto): Promise<void> {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // Verify old password
    const passwordValid = await bcrypt.compare(changePasswordDto.oldPassword, user.passwordHash);

    if (!passwordValid) {
      throw new BadRequestException('Old password is incorrect');
    }

    // Hash new password
    user.passwordHash = await bcrypt.hash(changePasswordDto.newPassword, 10);
    await this.usersRepository.save(user);

    // Log the action
    await this.auditLogsRepository.save({
      organizationId: user.organizationId,
      userId: user.id,
      entityType: 'User',
      entityId: user.id,
      action: 'CHANGE_PASSWORD',
    });
  }

  async requestPasswordReset(requestPasswordResetDto: RequestPasswordResetDto): Promise<void> {
    const user = await this.usersRepository.findOne({
      where: { email: requestPasswordResetDto.email },
    });

    if (!user) {
      // Don't reveal if user exists
      return;
    }

    // Generate reset token (valid for 1 hour)
    const resetToken = uuidv4();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    user.passwordResetToken = resetToken;
    user.passwordResetExpiresAt = expiresAt;
    await this.usersRepository.save(user);

    // Log the action
    await this.auditLogsRepository.save({
      organizationId: user.organizationId,
      userId: user.id,
      entityType: 'User',
      entityId: user.id,
      action: 'REQUEST_PASSWORD_RESET',
    });

    // TODO: Send email with reset link
    console.log(`Password reset token for ${user.email}: ${resetToken}`);
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto): Promise<void> {
    const user = await this.usersRepository.findOne({
      where: { passwordResetToken: resetPasswordDto.token },
    });

    if (!user) {
      throw new BadRequestException('Invalid reset token');
    }

    if (!user.passwordResetExpiresAt || user.passwordResetExpiresAt < new Date()) {
      throw new BadRequestException('Reset token has expired');
    }

    // Hash new password
    user.passwordHash = await bcrypt.hash(resetPasswordDto.newPassword, 10);
    user.passwordResetToken = null;
    user.passwordResetExpiresAt = null;
    await this.usersRepository.save(user);

    // Log the action
    await this.auditLogsRepository.save({
      organizationId: user.organizationId,
      userId: user.id,
      entityType: 'User',
      entityId: user.id,
      action: 'RESET_PASSWORD',
    });
  }

  private async generateAuthResponse(user: User): Promise<AuthResponseDto> {
    const accessToken = this.jwtService.sign(
      {
        sub: user.id,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId,
      },
      { expiresIn: this.configService.get('JWT_EXPIRATION') },
    );

    const refreshToken = this.jwtService.sign(
      { sub: user.id },
      {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
        expiresIn: this.configService.get('JWT_REFRESH_EXPIRATION'),
      },
    );

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        organizationId: user.organizationId,
      },
    };
  }
}
