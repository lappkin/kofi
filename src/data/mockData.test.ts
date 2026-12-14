import { describe, expect, it } from 'vitest';
import {
  ALL_STATUSES_ACCOUNT,
  APPLICATION_STATUS_LABELS,
  DEFAULT_ACCOUNT,
  EMPTY_ACCOUNT,
  EXHAUSTED_ACCOUNT,
  NEEDS_BANK_ACCOUNT,
  NEEDS_DOCUMENTS_ACCOUNT,
  PENDING_APPLICATION_ACCOUNT,
  PRELIMINARY_ACCOUNT,
  TOTAL_LIMIT,
  accountForScenario,
  assertDemoDataConsistency,
  cloneAccount,
  createInitialAccount,
  createRegisteredClientAccount,
  isSubsequentAdvanceFlow,
} from './mockData';

describe('demo AccountSnapshot', () => {
  it('keeps seed snapshots consistent', () => {
    expect(() => assertDemoDataConsistency(DEFAULT_ACCOUNT)).not.toThrow();
    expect(() => assertDemoDataConsistency(EMPTY_ACCOUNT)).not.toThrow();
    expect(() => assertDemoDataConsistency(EXHAUSTED_ACCOUNT)).not.toThrow();
    expect(() => assertDemoDataConsistency(PENDING_APPLICATION_ACCOUNT)).not.toThrow();
    expect(() => assertDemoDataConsistency(PRELIMINARY_ACCOUNT)).not.toThrow();
    expect(() => assertDemoDataConsistency(NEEDS_DOCUMENTS_ACCOUNT)).not.toThrow();
    expect(() => assertDemoDataConsistency(NEEDS_BANK_ACCOUNT)).not.toThrow();
    expect(() => assertDemoDataConsistency(ALL_STATUSES_ACCOUNT)).not.toThrow();
  });

  it('exposes preliminary and available limits', () => {
    expect(DEFAULT_ACCOUNT.preliminaryLimit).toBe(TOTAL_LIMIT);
    expect(DEFAULT_ACCOUNT.totalLimit).toBe(DEFAULT_ACCOUNT.preliminaryLimit);
    expect(DEFAULT_ACCOUNT.availableLimit).toBe(
      DEFAULT_ACCOUNT.preliminaryLimit - DEFAULT_ACCOUNT.usedLimit,
    );
    expect(EXHAUSTED_ACCOUNT.availableLimit).toBe(0);
    expect(EXHAUSTED_ACCOUNT.usedLimit).toBe(TOTAL_LIMIT);
    expect(EXHAUSTED_ACCOUNT.usedLimit).toBe(
      EXHAUSTED_ACCOUNT.advances.reduce((sum, a) => sum + a.outstanding, 0),
    );
    expect(EXHAUSTED_ACCOUNT.advances).toHaveLength(2);
    expect(EMPTY_ACCOUNT.availableLimit).toBe(TOTAL_LIMIT);
  });

  it('uses unique advance and bank account ids', () => {
    const ids = [
      ...DEFAULT_ACCOUNT.advances.map((a) => a.id),
      ...DEFAULT_ACCOUNT.archived.map((a) => a.id),
      ...DEFAULT_ACCOUNT.bankAccounts.map((b) => b.id),
    ];
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('includes user, legal entity, documents and applications fields', () => {
    expect(DEFAULT_ACCOUNT.user.name).toBe(DEFAULT_ACCOUNT.client.fullName);
    expect(DEFAULT_ACCOUNT.client.legalName).toContain('Звук и Свет');
    expect(DEFAULT_ACCOUNT.bankAccounts.length).toBeGreaterThan(0);
    expect(DEFAULT_ACCOUNT.documents.length).toBeGreaterThan(0);
    expect(DEFAULT_ACCOUNT.applications).toHaveLength(1);
    expect(DEFAULT_ACCOUNT.applications[0]?.status).toBe('rejected');
    expect(DEFAULT_ACCOUNT.archived).toHaveLength(2);
    expect(PENDING_APPLICATION_ACCOUNT.applications[0]?.status).toBe('under_review');
    expect(APPLICATION_STATUS_LABELS.under_review).toBe('На рассмотрении');
  });

  it('clones so mutations do not touch seeds', () => {
    const copy = cloneAccount(DEFAULT_ACCOUNT);
    copy.availableLimit = 1;
    copy.advances[0]!.outstanding = 0;
    expect(DEFAULT_ACCOUNT.availableLimit).not.toBe(1);
    expect(DEFAULT_ACCOUNT.advances[0]!.outstanding).not.toBe(0);
  });

  it('detects subsequent vs first advance flow', () => {
    expect(isSubsequentAdvanceFlow(DEFAULT_ACCOUNT)).toBe(true);
    expect(isSubsequentAdvanceFlow(EMPTY_ACCOUNT)).toBe(true);
    expect(isSubsequentAdvanceFlow(NEEDS_DOCUMENTS_ACCOUNT)).toBe(false);
    expect(isSubsequentAdvanceFlow(createRegisteredClientAccount('new@test.ru'))).toBe(false);
  });

  it('returns independent snapshots from scenarios', () => {
    const a = accountForScenario('default');
    const b = accountForScenario('default');
    a.applications.push({
      id: 'app-temp',
      createdAt: '01.01.2026',
      amount: 100_000,
      months: 6,
      method: 'balanced',
      balancedShare: 50,
      deferralQuarters: 0,
      status: 'under_review',
      bankAccountId: a.bankAccounts[0]!.id,
      documentIds: [],
    });
    expect(b.applications).toHaveLength(1);
    expect(a.applications).toHaveLength(2);
    expect(createInitialAccount().applications).toHaveLength(1);
  });

  it('uses PRELIMINARY_ACCOUNT for Новый клиент (empty) scenario', () => {
    const account = accountForScenario('empty');
    expect(account.applications[0]?.status).toBe('under_review');
    expect(account.preliminaryLimit).toBe(TOTAL_LIMIT);
    expect(account.advances).toHaveLength(0);
  });
});
