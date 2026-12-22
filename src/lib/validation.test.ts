import { describe, expect, it } from 'vitest';
import {
  evaluatePasswordPolicy,
  isValidHttpUrl,
  validateBugReport,
  validateEmail,
  validateScreenshotFile,
} from './validation';

describe('validateEmail', () => {
  it('accepts valid email addresses', () => {
    expect(validateEmail('user@example.com')).toBe(true);
    expect(validateEmail('alex.rivera+qa@company.co.uk')).toBe(true);
  });

  it('rejects invalid email addresses', () => {
    expect(validateEmail('')).toBe(false);
    expect(validateEmail('not-an-email')).toBe(false);
    expect(validateEmail('user@localhost')).toBe(false);
  });
});

describe('evaluatePasswordPolicy', () => {
  it('enforces minimum 12 characters and all character classes', () => {
    const strong = evaluatePasswordPolicy('StrongPass12!');
    expect(strong.valid).toBe(true);

    const tooShort = evaluatePasswordPolicy('Short1!');
    expect(tooShort.valid).toBe(false);
    expect(tooShort.checks.minLength).toBe(false);

    const noSpecial = evaluatePasswordPolicy('NoSpecialChar12');
    expect(noSpecial.valid).toBe(false);
    expect(noSpecial.checks.special).toBe(false);

    const noUpper = evaluatePasswordPolicy('alllowercase12!');
    expect(noUpper.valid).toBe(false);
    expect(noUpper.checks.uppercase).toBe(false);
  });
});

describe('isValidHttpUrl', () => {
  it('allows empty string or http/https URLs and rejects javascript: URLs', () => {
    expect(isValidHttpUrl('')).toBe(true);
    expect(isValidHttpUrl('https://issuesnap.app/login')).toBe(true);
    expect(isValidHttpUrl('http://localhost:5173')).toBe(true);
    expect(isValidHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isValidHttpUrl('not-a-url')).toBe(false);
  });
});

describe('validateBugReport', () => {
  const validInput = {
    title: 'Login button unresponsive',
    description: 'Clicking Sign In does nothing on Safari.',
    steps_to_reproduce: ['Open /login', 'Click Sign In'],
    expected_result: 'Form submits and signs in user.',
    actual_result: 'Nothing happens.',
    severity: 'High' as const,
    priority: 'Normal' as const,
    environment: 'Web app' as const,
    browser: 'Safari 17',
    operating_system: 'macOS',
    page_url: 'https://example.com/login',
  };

  it('passes for a complete valid bug report', () => {
    const res = validateBugReport(validInput);
    expect(res.valid).toBe(true);
    expect(res.errors).toEqual({});
  });

  it('reports errors for missing required fields and invalid URL', () => {
    const res = validateBugReport({
      ...validInput,
      title: '',
      description: '',
      steps_to_reproduce: ['   '],
      expected_result: '',
      actual_result: '',
      page_url: 'ftp://invalid.example.com',
    });

    expect(res.valid).toBe(false);
    expect(res.errors.title).toBeDefined();
    expect(res.errors.description).toBeDefined();
    expect(res.errors.steps_to_reproduce).toBeDefined();
    expect(res.errors.expected_result).toBeDefined();
    expect(res.errors.actual_result).toBeDefined();
    expect(res.errors.page_url).toBeDefined();
  });
});

describe('validateScreenshotFile', () => {
  it('accepts valid PNG/JPG/WEBP under 5MB and rejects invalid types or sizes', () => {
    const ok = new File(['abc'], 'bug.png', { type: 'image/png' });
    expect(validateScreenshotFile(ok)).toBeNull();

    const badType = new File(['<svg></svg>'], 'bug.svg', {
      type: 'image/svg+xml',
    });
    expect(validateScreenshotFile(badType)).toContain('PNG, JPG, and WEBP');

    const tooBig = new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'big.png', {
      type: 'image/png',
    });
    expect(validateScreenshotFile(tooBig)).toContain('5 MB');
  });
});
