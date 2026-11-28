/**
 * DEMO CALCULATION MODEL
 *
 * These formulas are illustrative placeholders for the Ko-Fi Credo prototype.
 * They are not Ko-Fi Credo production rules and require business validation
 * before any real financial product use.
 */

import { formatCurrency } from './format';

export const MIN_ADVANCE_AMOUNT = 10_000;
export const MIN_MONTHS = 1;
export const MAX_MONTHS = 12;
export const DAILY_RATE_PERCENT = 0.07;
export const FAST_REPAYMENT_SHARE = 100;
export const BALANCED_MIN_SHARE = 30;
export const BALANCED_MAX_SHARE = 100;
export const DEFAULT_BALANCED_SHARE = 50;
export const DEFAULT_AMOUNT = 538_875;
export const DEFAULT_MONTHS = 12;
export const EXAMPLE_REVENUE = 100_000;

export type RepaymentMethod = 'fast' | 'balanced';

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Illustrative: max scales linearly with selected months, capped at the available limit. */
export function maxAmountForPeriod(availableLimit: number, selectedMonths: number): number {
  const safeLimit = Number.isFinite(availableLimit) ? Math.max(0, availableLimit) : 0;
  const months = clamp(Math.round(selectedMonths), MIN_MONTHS, MAX_MONTHS);
  return Math.min(safeLimit, Math.floor((safeLimit * months) / 12));
}

export function userRevenueShare(repaymentShare: number): number {
  return 100 - repaymentShare;
}

export function effectiveRepaymentShare(
  method: RepaymentMethod,
  balancedShare: number,
): number {
  if (method === 'fast') return FAST_REPAYMENT_SHARE;
  return clamp(Math.round(balancedShare), BALANCED_MIN_SHARE, BALANCED_MAX_SHARE);
}

export function revenueSplit(exampleRevenue: number, repaymentShare: number) {
  const share = clamp(repaymentShare, 0, 100);
  const repaymentAmount = (exampleRevenue * share) / 100;
  const userAmount = exampleRevenue - repaymentAmount;
  return { repaymentAmount, userAmount };
}

export function usedLimitRatio(used: number, total: number): number {
  if (!Number.isFinite(used) || !Number.isFinite(total) || total <= 0) return 0;
  return clamp(used / total, 0, 1);
}

export type AmountValidation = { ok: true; amount: number } | { ok: false; error: string };

export function validateAdvanceAmount(
  amount: number | null,
  maxAmount: number,
  minAmount = MIN_ADVANCE_AMOUNT,
): AmountValidation {
  if (amount === null || !Number.isFinite(amount)) {
    return { ok: false, error: 'Введите корректную сумму аванса' };
  }
  if (amount < minAmount) {
    return {
      ok: false,
      error: `Минимальная сумма — ${formatCurrency(minAmount)}`,
    };
  }
  if (maxAmount <= 0) {
    return { ok: false, error: 'Доступный лимит исчерпан' };
  }
  if (amount > maxAmount) {
    return {
      ok: false,
      error: `Сумма превышает доступный максимум ${formatCurrency(maxAmount)} для выбранного периода`,
    };
  }
  return { ok: true, amount };
}

export type CalculatorInputs = {
  amount: number | null;
  months: number;
  method: RepaymentMethod;
  balancedShare: number;
  availableLimit: number;
};

export type CalculatorSummary = {
  amount: number | null;
  months: number;
  dailyRatePercent: number;
  method: RepaymentMethod;
  repaymentShare: number;
  userShare: number;
  maxAmount: number;
  example: { repaymentAmount: number; userAmount: number };
  validation: AmountValidation;
  canContinue: boolean;
};

export function calculateSummary(inputs: CalculatorInputs): CalculatorSummary {
  const months = clamp(Math.round(inputs.months), MIN_MONTHS, MAX_MONTHS);
  const maxAmount = maxAmountForPeriod(inputs.availableLimit, months);
  const repaymentShare = effectiveRepaymentShare(inputs.method, inputs.balancedShare);
  const userShare = userRevenueShare(repaymentShare);
  const validation = validateAdvanceAmount(inputs.amount, maxAmount);
  const example = revenueSplit(EXAMPLE_REVENUE, repaymentShare);

  return {
    amount: validation.ok ? validation.amount : inputs.amount,
    months,
    dailyRatePercent: DAILY_RATE_PERCENT,
    method: inputs.method,
    repaymentShare,
    userShare,
    maxAmount,
    example,
    validation,
    canContinue: validation.ok,
  };
}
