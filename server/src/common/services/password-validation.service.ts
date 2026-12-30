import { Injectable, BadRequestException } from '@nestjs/common';

@Injectable()
export class PasswordValidationService {
  private readonly minLength = parseInt(process.env.MIN_PASSWORD_LENGTH || '8');
  private readonly requireUppercase = process.env.REQUIRE_UPPERCASE === 'true';
  private readonly requireLowercase = process.env.REQUIRE_LOWERCASE === 'true';
  private readonly requireNumbers = process.env.REQUIRE_NUMBERS === 'true';
  private readonly requireSpecialChars = process.env.REQUIRE_SPECIAL_CHARS === 'true';

  validate(password: string): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (password.length < this.minLength) {
      errors.push(`Password must be at least ${this.minLength} characters long`);
    }

    if (this.requireUppercase && !/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }

    if (this.requireLowercase && !/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }

    if (this.requireNumbers && !/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    }

    if (this.requireSpecialChars && !/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push('Password must contain at least one special character (!@#$%^&*etc)');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  validateOrThrow(password: string): void {
    const result = this.validate(password);
    if (!result.valid) {
      throw new BadRequestException({
        message: 'Password does not meet requirements',
        errors: result.errors,
      });
    }
  }
}
