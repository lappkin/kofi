import { describe, expect, it } from 'vitest';
import { isPasswordValid, isValidEmail, passwordChecks } from './authValidation';

describe('authValidation', () => {
  it('validates email format', () => {
    expect(isValidEmail('ilya@musicstore.ru')).toBe(true);
    expect(isValidEmail('ilya@musicstore')).toBe(false);
    expect(isValidEmail('')).toBe(false);
  });

  it('checks password rules from the design', () => {
    expect(passwordChecks('Credo2026')).toEqual({
      minLength: true,
      hasUppercase: true,
      hasDigit: true,
    });
    expect(isPasswordValid('credo')).toBe(false);
    expect(isPasswordValid('Credo2026')).toBe(true);
  });
});
