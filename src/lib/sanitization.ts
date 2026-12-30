/**
 * Input Sanitization Utility
 * Prevents XSS, injection attacks, and other input-based vulnerabilities
 */

// List of dangerous HTML tags and attributes
const DANGEROUS_TAGS = [
  'script', 'iframe', 'object', 'embed', 'style', 'link',
];

const DANGEROUS_ATTRS = [
  'onclick', 'onerror', 'onload', 'onmouseover', 'onkeydown',
  'onchange', 'onsubmit', 'onmouseenter', 'onfocus', 'onblur',
  'onwheel', 'ondrag', 'ondrop',
];

/**
 * Sanitize user input to prevent XSS attacks
 * @param input Raw user input
 * @returns Sanitized string safe for display
 */
export const sanitizeInput = (input: string | null | undefined): string => {
  if (!input) return '';

  // Convert to string if needed
  let sanitized = String(input);

  // Encode HTML special characters
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;',
  };

  sanitized = sanitized.replace(/[&<>"'\/]/g, (char) => map[char]);

  return sanitized;
};

/**
 * Sanitize HTML content while preserving safe formatting
 * @param html HTML content to sanitize
 * @returns Safe HTML with dangerous tags removed
 */
export const sanitizeHtml = (html: string): string => {
  if (!html) return '';

  let sanitized = String(html);

  // Remove dangerous tags
  DANGEROUS_TAGS.forEach(tag => {
    const regex = new RegExp(`<${tag}[^>]*>.*?</${tag}>|<${tag}[^>]*\\/>`, 'gi');
    sanitized = sanitized.replace(regex, '');
  });

  // Remove dangerous attributes
  DANGEROUS_ATTRS.forEach(attr => {
    const regex = new RegExp(`\\s${attr}\\s*=\\s*["']?[^"']*["']?`, 'gi');
    sanitized = sanitized.replace(regex, '');
  });

  return sanitized;
};

/**
 * Validate and sanitize email address
 * @param email Email address
 * @returns Sanitized email or empty string if invalid
 */
export const sanitizeEmail = (email: string): string => {
  if (!email) return '';

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const sanitized = String(email).trim().toLowerCase();

  return emailRegex.test(sanitized) ? sanitized : '';
};

/**
 * Validate and sanitize URL to prevent javascript: and data: protocols
 * @param url URL string
 * @returns Safe URL or empty string if invalid
 */
export const sanitizeUrl = (url: string): string => {
  if (!url) return '';

  try {
    const parsed = new URL(url);
    // Only allow http and https protocols
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return '';
    }
    return parsed.toString();
  } catch {
    // If URL parsing fails, it's not a valid URL
    return '';
  }
};

/**
 * Validate password strength
 * @param password Password to validate
 * @returns Object with validation result and error messages
 */
export const validatePassword = (password: string): {
  isValid: boolean;
  errors: string[];
} => {
  const errors: string[] = [];

  if (!password) {
    errors.push('Password is required');
    return { isValid: false, errors };
  }

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }

  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }

  if (!/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }

  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Validate email format
 * @param email Email address
 * @returns true if valid, false otherwise
 */
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate phone number format
 * @param phone Phone number
 * @returns true if valid, false otherwise
 */
export const validatePhone = (phone: string): boolean => {
  const phoneRegex = /^[\d\s\-\+\(\)]{10,}$/;
  return phoneRegex.test(phone);
};

/**
 * Sanitize object input (deep sanitization)
 * @param obj Object to sanitize
 * @returns Sanitized object
 */
export const sanitizeObject = <T extends Record<string, any>>(obj: T): T => {
  const sanitized = { ...obj };

  Object.keys(sanitized).forEach(key => {
    const value = sanitized[key];

    if (typeof value === 'string') {
      sanitized[key] = sanitizeInput(value);
    } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      sanitized[key] = sanitizeObject(value);
    } else if (Array.isArray(value)) {
      sanitized[key] = value.map(item =>
        typeof item === 'string' ? sanitizeInput(item) : item,
      );
    }
  });

  return sanitized;
};

/**
 * Validate form input before submission
 * @param formData Form data object
 * @param rules Validation rules
 * @returns Object with validation result and field errors
 */
export const validateForm = (
  formData: Record<string, any>,
  rules: Record<string, { required?: boolean; type?: string; minLength?: number; maxLength?: number; pattern?: RegExp }>,
): { isValid: boolean; errors: Record<string, string[]> } => {
  const errors: Record<string, string[]> = {};

  Object.keys(rules).forEach(field => {
    const rule = rules[field];
    const value = formData[field];

    if (rule.required && (!value || value.toString().trim() === '')) {
      if (!errors[field]) errors[field] = [];
      errors[field].push(`${field} is required`);
    }

    if (value && rule.type === 'email' && !validateEmail(value)) {
      if (!errors[field]) errors[field] = [];
      errors[field].push(`${field} must be a valid email`);
    }

    if (value && rule.minLength && value.toString().length < rule.minLength) {
      if (!errors[field]) errors[field] = [];
      errors[field].push(`${field} must be at least ${rule.minLength} characters`);
    }

    if (value && rule.maxLength && value.toString().length > rule.maxLength) {
      if (!errors[field]) errors[field] = [];
      errors[field].push(`${field} must not exceed ${rule.maxLength} characters`);
    }

    if (value && rule.pattern && !rule.pattern.test(value)) {
      if (!errors[field]) errors[field] = [];
      errors[field].push(`${field} has invalid format`);
    }
  });

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};
