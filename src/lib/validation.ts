import type { BugReportInput } from '../types/bugReport';

export interface PasswordPolicyResult {
  valid: boolean;
  checks: {
    minLength: boolean;
    uppercase: boolean;
    lowercase: boolean;
    number: boolean;
    special: boolean;
  };
}

export const PASSWORD_MIN_LENGTH = 12;

export function validateEmail(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed || trimmed.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function evaluatePasswordPolicy(password: string): PasswordPolicyResult {
  const checks = {
    minLength: password.length >= PASSWORD_MIN_LENGTH,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9\s]/.test(password),
  };

  return {
    valid: Object.values(checks).every(Boolean),
    checks,
  };
}

export function isValidHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true; // optional field
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export interface BugReportValidationErrors {
  title?: string;
  description?: string;
  steps_to_reproduce?: string;
  expected_result?: string;
  actual_result?: string;
  page_url?: string;
  browser?: string;
  operating_system?: string;
}

export function validateBugReport(input: BugReportInput): {
  valid: boolean;
  errors: BugReportValidationErrors;
} {
  const errors: BugReportValidationErrors = {};

  const title = input.title.trim();
  if (!title) {
    errors.title = 'Report title is required.';
  } else if (title.length < 3 || title.length > 160) {
    errors.title = 'Title must be between 3 and 160 characters.';
  }

  const description = input.description.trim();
  if (!description) {
    errors.description = 'Short description is required.';
  } else if (description.length < 5 || description.length > 4000) {
    errors.description = 'Description must be between 5 and 4,000 characters.';
  }

  const cleanedSteps = input.steps_to_reproduce
    .map((s) => s.trim())
    .filter(Boolean);
  if (cleanedSteps.length === 0) {
    errors.steps_to_reproduce = 'Add at least one step to reproduce.';
  } else if (cleanedSteps.some((s) => s.length > 500)) {
    errors.steps_to_reproduce = 'Each step must be 500 characters or fewer.';
  }

  const expected = input.expected_result.trim();
  if (!expected) {
    errors.expected_result = 'Expected result is required.';
  } else if (expected.length < 2 || expected.length > 2000) {
    errors.expected_result =
      'Expected result must be between 2 and 2,000 characters.';
  }

  const actual = input.actual_result.trim();
  if (!actual) {
    errors.actual_result = 'Actual result is required.';
  } else if (actual.length < 2 || actual.length > 2000) {
    errors.actual_result =
      'Actual result must be between 2 and 2,000 characters.';
  }

  if (input.page_url.trim() && !isValidHttpUrl(input.page_url)) {
    errors.page_url = 'Enter a valid URL starting with http:// or https://.';
  }

  if (input.browser.trim().length > 120) {
    errors.browser = 'Browser must be 120 characters or fewer.';
  }

  if (input.operating_system.trim().length > 120) {
    errors.operating_system =
      'Operating system must be 120 characters or fewer.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export const ALLOWED_SCREENSHOT_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
] as const;
export const MAX_SCREENSHOT_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateScreenshotFile(file: File): string | null {
  if (
    !ALLOWED_SCREENSHOT_TYPES.includes(
      file.type as (typeof ALLOWED_SCREENSHOT_TYPES)[number],
    )
  ) {
    return 'Only PNG, JPG, and WEBP images are allowed.';
  }
  if (file.size > MAX_SCREENSHOT_SIZE_BYTES) {
    return 'Screenshot must be 5 MB or smaller.';
  }
  return null;
}
