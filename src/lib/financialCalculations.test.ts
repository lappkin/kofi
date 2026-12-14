import { describe, expect, it } from 'vitest';
import {
  BALANCED_MAX_SHARE,
  BALANCED_MIN_SHARE,
  EXAMPLE_REVENUE,
  calculateSummary,
  demoCommission,
  demoExpectedDates,
  demoTotalReturn,
  effectiveRepaymentShare,
  maxAmountForPeriod,
  revenueSplit,
  userRevenueShare,
  validateAdvanceAmount,
} from './financialCalculations';

describe('maxAmountForPeriod (illustrative demo model)', () => {
  it('returns the full available limit at 12 months', () => {
    expect(maxAmountForPeriod(538_875, 12)).toBe(538_875);
  });

  it('scales linearly and floors the result', () => {
    expect(maxAmountForPeriod(538_875, 6)).toBe(Math.floor((538_875 * 6) / 12));
    expect(maxAmountForPeriod(538_875, 1)).toBe(Math.floor(538_875 / 12));
  });

  it('never exceeds the available limit', () => {
    expect(maxAmountForPeriod(100_000, 12)).toBe(100_000);
    expect(maxAmountForPeriod(100_000, 24)).toBe(100_000);
  });

  it('returns 0 when the limit is exhausted', () => {
    expect(maxAmountForPeriod(0, 12)).toBe(0);
  });
});

describe('revenue distribution', () => {
  it('keeps 50% with the user at 50% repayment', () => {
    expect(userRevenueShare(50)).toBe(50);
    expect(revenueSplit(EXAMPLE_REVENUE, 50)).toEqual({
      repaymentAmount: 50_000,
      userAmount: 50_000,
    });
  });

  it('keeps 25% with the user at 75% repayment', () => {
    expect(userRevenueShare(75)).toBe(25);
    expect(revenueSplit(EXAMPLE_REVENUE, 75)).toEqual({
      repaymentAmount: 75_000,
      userAmount: 25_000,
    });
  });

  it('keeps 0% with the user at 100% repayment', () => {
    expect(userRevenueShare(100)).toBe(0);
    expect(revenueSplit(EXAMPLE_REVENUE, 100)).toEqual({
      repaymentAmount: 100_000,
      userAmount: 0,
    });
  });
});

describe('repayment methods', () => {
  it('fixes fast repayment at 100%', () => {
    expect(effectiveRepaymentShare('fast', 50)).toBe(100);
    expect(effectiveRepaymentShare('fast', 30)).toBe(100);
  });

  it('clamps balanced repayment to 30–100%', () => {
    expect(effectiveRepaymentShare('balanced', 50)).toBe(50);
    expect(effectiveRepaymentShare('balanced', 10)).toBe(BALANCED_MIN_SHARE);
    expect(effectiveRepaymentShare('balanced', 140)).toBe(BALANCED_MAX_SHARE);
  });
});

describe('validateAdvanceAmount', () => {
  it('rejects amounts above the period maximum without changing them', () => {
    const result = validateAdvanceAmount(400_000, 269_437);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/максимум/);
  });

  it('rejects invalid numeric input', () => {
    expect(validateAdvanceAmount(null, 100_000).ok).toBe(false);
    expect(validateAdvanceAmount(Number.NaN, 100_000).ok).toBe(false);
    expect(validateAdvanceAmount(5_000, 100_000).ok).toBe(false);
  });

  it('accepts an in-range amount', () => {
    expect(validateAdvanceAmount(300_000, 538_875)).toEqual({ ok: true, amount: 300_000 });
  });
});

describe('calculateSummary', () => {
  it('disables continuation when amount exceeds the recalculated maximum', () => {
    const summary = calculateSummary({
      amount: 300_000,
      months: 1,
      method: 'balanced',
      balancedShare: 50,
      availableLimit: 538_875,
    });
    expect(summary.maxAmount).toBe(Math.floor(538_875 / 12));
    expect(summary.canContinue).toBe(false);
    expect(summary.amount).toBe(300_000);
  });

  it('uses 100% repayment for the fast method in the summary', () => {
    const summary = calculateSummary({
      amount: 300_000,
      months: 12,
      method: 'fast',
      balancedShare: 40,
      availableLimit: 538_875,
    });
    expect(summary.repaymentShare).toBe(100);
    expect(summary.userShare).toBe(0);
    expect(summary.canContinue).toBe(true);
  });

  it('keeps a 75/25 split for balanced repayment', () => {
    const summary = calculateSummary({
      amount: 300_000,
      months: 12,
      method: 'balanced',
      balancedShare: 75,
      availableLimit: 538_875,
    });
    expect(summary.repaymentShare).toBe(75);
    expect(summary.userShare).toBe(25);
    expect(summary.example).toEqual({ repaymentAmount: 75_000, userAmount: 25_000 });
  });

  it('recalculates the period maximum without silently changing the amount', () => {
    const summary = calculateSummary({
      amount: 300_000,
      months: 6,
      method: 'balanced',
      balancedShare: 50,
      availableLimit: 538_875,
    });
    expect(summary.maxAmount).toBe(Math.floor((538_875 * 6) / 12));
    expect(summary.amount).toBe(300_000);
    expect(summary.canContinue).toBe(false);
  });

  it('keeps advance + commission = total return for edge and mid amounts', () => {
    for (const amount of [10_000, 300_000, 4_000_000]) {
      const commission = demoCommission(amount, 12);
      const total = demoTotalReturn(amount, commission);
      expect(total).toBe(amount + commission);
    }
    expect(demoCommission(300_000, 12)).toBe(76_650);
    expect(demoCommission(4_000_000, 12)).toBe(1_022_000);
    expect(demoCommission(300_000, 6)).toBe(Math.round(300_000 * 0.0007 * ((6 * 365) / 12)));
  });

  it('exposes commission and dates in the summary', () => {
    const summary = calculateSummary({
      amount: 300_000,
      months: 12,
      method: 'balanced',
      balancedShare: 50,
      deferralQuarters: 1,
      availableLimit: 8_100_000,
    });
    expect(summary.commission).toBe(76_650);
    expect(summary.totalReturn).toBe(376_650);
    expect(summary.deferralQuarters).toBe(1);
    expect(summary.firstPaymentDate).toBe(demoExpectedDates(12, 1).firstPaymentDate);
    expect(summary.expectedRepaymentDate).toBe('20.10.2027');
  });
});

describe('demoExpectedDates', () => {
  it('shifts first payment by one quarter when deferral is on', () => {
    expect(demoExpectedDates(12, 0).firstPaymentDate).toBe('20.01.2027');
    expect(demoExpectedDates(12, 1).firstPaymentDate).toBe('20.04.2027');
  });
});
