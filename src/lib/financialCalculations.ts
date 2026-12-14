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
/** Daily rate as a decimal fraction for demo commission (0.07% → 0.0007). */
export const DAILY_RATE_FRACTION = DAILY_RATE_PERCENT / 100;
export const DAYS_PER_YEAR = 365;
export const FAST_REPAYMENT_SHARE = 100;
export const BALANCED_MIN_SHARE = 30;
export const BALANCED_MAX_SHARE = 100;
export const DEFAULT_BALANCED_SHARE = 50;
/** Fits remaining limit after the demo active advance repayment (~218 875 ₽). */
/** Демо-сумма как в макете First Advance / Balanced / Deferral. */
export const DEFAULT_AMOUNT = 4_000_000;
export const DEFAULT_MONTHS = 12;
/** Как в макете First Advance / Deferral — отсрочка «Да» по умолчанию. */
export const DEFAULT_DEFERRAL_QUARTERS = 1;
export const MAX_DEFERRAL_QUARTERS = 1;
export const EXAMPLE_REVENUE = 100_000;

/** Fixed demo issue date for expected payment labels in the calculator. */
export const DEMO_ISSUE_DATE = { year: 2026, month: 10, day: 20 };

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

/**
 * DEMO: commission = amount × 0.07%/day × (months × 365 / 12).
 * Not a production Ko-Fi Credo rule — see PROTOTYPE_PLAN.md.
 */
export function demoPeriodDays(months: number): number {
  const safeMonths = clamp(Math.round(months), MIN_MONTHS, MAX_MONTHS);
  return (safeMonths * DAYS_PER_YEAR) / 12;
}

export function demoCommission(amount: number, months: number): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  return Math.round(amount * DAILY_RATE_FRACTION * demoPeriodDays(months));
}

export function demoTotalReturn(amount: number, commission: number): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  return Math.round(amount) + Math.round(commission);
}

function addCalendarMonths(
  base: { year: number; month: number; day: number },
  monthsToAdd: number,
): { year: number; month: number; day: number } {
  const index = base.month - 1 + monthsToAdd;
  const year = base.year + Math.floor(index / 12);
  const month = ((index % 12) + 12) % 12 + 1;
  return { year, month, day: base.day };
}

function formatRuDate(parts: { year: number; month: number; day: number }): string {
  const dd = String(parts.day).padStart(2, '0');
  const mm = String(parts.month).padStart(2, '0');
  return `${dd}.${mm}.${parts.year}`;
}

/**
 * DEMO expected dates from a fixed issue anchor + deferral quarters.
 * Deferral shifts the first payment by 3 months per quarter.
 */
export function demoExpectedDates(months: number, deferralQuarters: number) {
  const safeMonths = clamp(Math.round(months), MIN_MONTHS, MAX_MONTHS);
  const deferral = clamp(Math.round(deferralQuarters), 0, MAX_DEFERRAL_QUARTERS);
  const firstPayment = addCalendarMonths(DEMO_ISSUE_DATE, 3 + deferral * 3);
  const expectedRepayment = addCalendarMonths(DEMO_ISSUE_DATE, safeMonths);
  return {
    firstPaymentDate: formatRuDate(firstPayment),
    expectedRepaymentDate: formatRuDate(expectedRepayment),
    deferralQuarters: deferral,
  };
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
  deferralQuarters?: number;
};

export type CalculatorSummary = {
  amount: number | null;
  months: number;
  dailyRatePercent: number;
  method: RepaymentMethod;
  repaymentShare: number;
  userShare: number;
  maxAmount: number;
  deferralQuarters: number;
  /** DEMO commission for the selected period; null when amount is invalid. */
  commission: number | null;
  /** DEMO total return = amount + commission; null when amount is invalid. */
  totalReturn: number | null;
  firstPaymentDate: string;
  expectedRepaymentDate: string;
  example: { repaymentAmount: number; userAmount: number };
  validation: AmountValidation;
  canContinue: boolean;
};

export function calculateSummary(inputs: CalculatorInputs): CalculatorSummary {
  const months = clamp(Math.round(inputs.months), MIN_MONTHS, MAX_MONTHS);
  const deferralQuarters = clamp(
    Math.round(inputs.deferralQuarters ?? DEFAULT_DEFERRAL_QUARTERS),
    0,
    MAX_DEFERRAL_QUARTERS,
  );
  const maxAmount = maxAmountForPeriod(inputs.availableLimit, months);
  const repaymentShare = effectiveRepaymentShare(inputs.method, inputs.balancedShare);
  const userShare = userRevenueShare(repaymentShare);
  const validation = validateAdvanceAmount(inputs.amount, maxAmount);
  const example = revenueSplit(EXAMPLE_REVENUE, repaymentShare);
  const amount = validation.ok ? validation.amount : inputs.amount;
  const commission =
    validation.ok && amount != null ? demoCommission(amount, months) : null;
  const totalReturn =
    validation.ok && amount != null && commission != null
      ? demoTotalReturn(amount, commission)
      : null;
  const dates = demoExpectedDates(months, deferralQuarters);

  return {
    amount,
    months,
    dailyRatePercent: DAILY_RATE_PERCENT,
    method: inputs.method,
    repaymentShare,
    userShare,
    maxAmount,
    deferralQuarters,
    commission,
    totalReturn,
    firstPaymentDate: dates.firstPaymentDate,
    expectedRepaymentDate: dates.expectedRepaymentDate,
    example,
    validation,
    canContinue: validation.ok,
  };
}
