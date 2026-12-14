import { describe, expect, it } from 'vitest';
import { hashForRoute, parseLocationHash, routesEqual } from './navigation';

describe('navigation', () => {
  it('parses known pages and advance ids from hash', () => {
    expect(parseLocationHash('#/dashboard')).toEqual({
      page: 'dashboard',
      selectedAdvanceId: null,
    });
    expect(parseLocationHash('#/advances/1')).toEqual({
      page: 'advances',
      selectedAdvanceId: '1',
    });
    expect(parseLocationHash('#/archive')).toEqual({
      page: 'archive',
      selectedAdvanceId: null,
    });
  });

  it('falls back to dashboard for unknown hashes', () => {
    expect(parseLocationHash('#/unknown')).toEqual({
      page: 'dashboard',
      selectedAdvanceId: null,
    });
    expect(parseLocationHash('')).toEqual({
      page: 'dashboard',
      selectedAdvanceId: null,
    });
  });

  it('builds hashes for routes', () => {
    expect(hashForRoute('new-advance', null)).toBe('#/new-advance');
    expect(hashForRoute('advances', 'a1')).toBe('#/advances/a1');
    expect(hashForRoute('advances', null)).toBe('#/advances');
    expect(hashForRoute('profile', null)).toBe('#/profile');
  });

  it('parses auth, landing and profile pages', () => {
    expect(parseLocationHash('#/login')).toEqual({
      page: 'login',
      selectedAdvanceId: null,
    });
    expect(parseLocationHash('#/register')).toEqual({
      page: 'register',
      selectedAdvanceId: null,
    });
    expect(parseLocationHash('#/register-invalid')).toEqual({
      page: 'register-invalid',
      selectedAdvanceId: null,
    });
    expect(parseLocationHash('#/set-password')).toEqual({
      page: 'set-password',
      selectedAdvanceId: null,
    });
    expect(parseLocationHash('#/landing')).toEqual({
      page: 'landing',
      selectedAdvanceId: null,
    });
    expect(parseLocationHash('#/landing-zvonko')).toEqual({
      page: 'landing-zvonko',
      selectedAdvanceId: null,
    });
    expect(parseLocationHash('#/profile')).toEqual({
      page: 'profile',
      selectedAdvanceId: null,
    });
  });

  it('compares routes', () => {
    expect(
      routesEqual(
        { page: 'advances', selectedAdvanceId: '1' },
        { page: 'advances', selectedAdvanceId: '1' },
      ),
    ).toBe(true);
    expect(
      routesEqual(
        { page: 'advances', selectedAdvanceId: '1' },
        { page: 'advances', selectedAdvanceId: null },
      ),
    ).toBe(false);
  });
});
