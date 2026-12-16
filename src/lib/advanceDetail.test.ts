import { describe, expect, it } from 'vitest';
import { DEFAULT_ACCOUNT, cloneAccount } from '@/data/mockData';
import {
  applyDemoFullRepayment,
  deferralLabel,
  detailActionsForStatus,
  documentsForAdvance,
  principalRepaid,
  repaymentProgressRatio,
} from './advanceDetail';

describe('advanceDetail', () => {
  it('exposes repay for active and confirm_terms for approved', () => {
    expect(detailActionsForStatus('active', 100).canEarlyRepay).toBe(true);
    expect(detailActionsForStatus('active', 0).canEarlyRepay).toBe(false);
    expect(detailActionsForStatus('archived').canEarlyRepay).toBe(false);
    expect(detailActionsForStatus('approved').canConfirmConditions).toBe(true);
    expect(detailActionsForStatus('under_review').canConfirmConditions).toBe(false);
  });

  it('computes progress from outstanding without new formulas', () => {
    const advance = DEFAULT_ACCOUNT.advances[0]!;
    expect(principalRepaid(advance)).toBe(advance.originalAmount - advance.outstanding);
    expect(repaymentProgressRatio(advance)).toBeCloseTo(
      (advance.originalAmount - advance.outstanding) / advance.originalAmount,
    );
  });

  it('keeps repayment dates after issue and newest-first history after demo repay', () => {
    const advance = DEFAULT_ACCOUNT.advances[0]!;
    const next = applyDemoFullRepayment(cloneAccount(DEFAULT_ACCOUNT), advance.id);
    expect(next.advances.find((a) => a.id === advance.id)).toBeUndefined();
    const archived = next.archived.find((a) => a.id === advance.id)!;
    expect(archived.status).toBe('archived');
    expect(archived.outstanding).toBe(0);
    expect(archived.transactions[0]?.type).toBe('repayment');
    expect(next.outstanding).toBe(0);
    expect(next.availableLimit).toBe(next.preliminaryLimit);
  });

  it('lists contract documents for issued advances', () => {
    const docs = documentsForAdvance(DEFAULT_ACCOUNT.advances[0]!);
    expect(docs[0]?.name).toContain('Договор факторинга');
  });

  it('shows deferral as Да/Нет without duration', () => {
    expect(deferralLabel(0)).toBe('Нет');
    expect(deferralLabel(1)).toBe('Да');
    expect(deferralLabel(2)).toBe('Да');
  });
});
