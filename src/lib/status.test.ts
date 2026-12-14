import { describe, expect, it } from 'vitest';
import {
  ALL_STATUSES_ACCOUNT,
  EMPTY_ACCOUNT,
  PRELIMINARY_ACCOUNT,
  accountForScenario,
  withApplicationStatus,
} from '@/data/mockData';
import {
  TABLE_STATUS_LABELS,
  actionsForStatus,
  archiveTableRows,
  canPerformAction,
  dashboardTableRows,
  showPreliminaryLimit,
  statusTone,
} from './status';

describe('dashboard status helpers', () => {
  it('covers all status labels and tones including overdue', () => {
    expect(Object.keys(TABLE_STATUS_LABELS)).toHaveLength(10);
    expect(TABLE_STATUS_LABELS.overdue).toBe('Просрочен');
    expect(TABLE_STATUS_LABELS.awaiting_signature).toBe('Ожидает подписания');
    expect(TABLE_STATUS_LABELS.rejected).toBe('Отказ');
    // Figma §07 + table `12:11094` — only these seven badge labels in UI.
    const FIGMA_BADGE_LABELS = new Set([
      'На рассмотрении',
      'Одобрена',
      'Ожидает подписания',
      'Действующий',
      'Просрочен',
      'Погашен',
      'Отказ',
    ]);
    const uniqueLabels = new Set(Object.values(TABLE_STATUS_LABELS));
    expect([...uniqueLabels].sort()).toEqual([...FIGMA_BADGE_LABELS].sort());
    expect(TABLE_STATUS_LABELS.needs_documents).toBe('Одобрена');
    expect(TABLE_STATUS_LABELS.needs_bank_details).toBe('Одобрена');
    expect(statusTone('active')).toBe('success');
    expect(statusTone('archived')).toBe('success');
    expect(statusTone('repaid')).toBe('success');
    expect(statusTone('under_review')).toBe('neutral');
    expect(statusTone('approved')).toBe('success');
    expect(statusTone('rejected')).toBe('error');
    expect(statusTone('overdue')).toBe('error');
    expect(statusTone('needs_documents')).toBe('warning');
    expect(statusTone('needs_bank_details')).toBe('warning');
    expect(statusTone('awaiting_signature')).toBe('warning');
  });

  it('gates actions by status', () => {
    expect(canPerformAction('under_review', 'view')).toBe(true);
    expect(canPerformAction('under_review', 'repay')).toBe(false);
    expect(canPerformAction('active', 'repay')).toBe(true);
    expect(canPerformAction('overdue', 'repay')).toBe(true);
    expect(actionsForStatus('overdue')).toEqual(['view', 'repay']);
    expect(actionsForStatus('needs_documents')).toContain('continue_documents');
    expect(actionsForStatus('needs_bank_details')).toContain('continue_bank');
    expect(actionsForStatus('approved')).toContain('confirm_terms');
    expect(actionsForStatus('rejected')).toContain('request_advance');
  });

  it('shows preliminary limit only for first pending application', () => {
    expect(showPreliminaryLimit(PRELIMINARY_ACCOUNT)).toBe(true);
    expect(showPreliminaryLimit(EMPTY_ACCOUNT)).toBe(false);
    expect(showPreliminaryLimit(accountForScenario('default'))).toBe(false);
    expect(showPreliminaryLimit(accountForScenario('empty'))).toBe(true);
  });

  it('maps Новый клиент scenario to first pending application snapshot', () => {
    const account = accountForScenario('empty');
    expect(account.applications).toHaveLength(1);
    expect(account.applications[0]?.status).toBe('under_review');
    expect(account.applications[0]?.amount).toBe(4_000_000);
    expect(account.advances).toHaveLength(0);
  });

  it('builds dashboard rows from applications and advances', () => {
    const rows = dashboardTableRows(ALL_STATUSES_ACCOUNT, { includeArchived: false });
    const statuses = new Set(rows.map((row) => row.status));
    expect(statuses.has('under_review')).toBe(true);
    expect(statuses.has('approved')).toBe(true);
    expect(statuses.has('awaiting_signature')).toBe(true);
    expect(statuses.has('active')).toBe(true);
    expect(statuses.has('overdue')).toBe(true);
    expect(rows).toHaveLength(5);
    expect(rows[0]?.kind).toBe('application');
    expect(rows[0]?.originalAmount).toBe(8_100_000);
    expect(rows[1]?.originalAmount).toBe(480_000);
    expect(rows[2]?.originalAmount).toBe(320_000);
    expect(rows[3]?.agreement).toBe('ZV-2026-18385');
    expect(rows[4]?.agreement).toBe('ZV-2026-84155');
  });

  it('builds archive rows from repaid advances and rejected applications', () => {
    const account = accountForScenario('default');
    const rows = archiveTableRows(account);
    expect(rows).toHaveLength(3);
    expect(rows[0]?.status).toBe('archived');
    expect(rows[0]?.agreement).toBe('ZV-2026-59745');
    expect(rows[0]?.repaymentDate).toBe('20.10.2026');
    expect(rows[1]?.status).toBe('archived');
    expect(rows[1]?.agreement).toBe('ZV-2026-18385');
    expect(rows[2]?.status).toBe('rejected');
    expect(rows[2]?.agreement).toBe('ZV-2026-84155');
    expect(rows[2]?.repaymentDate).toBeNull();
    expect(archiveTableRows(accountForScenario('empty'))).toHaveLength(0);
  });

  it('updates application status via demo helper', () => {
    const next = withApplicationStatus(
      PRELIMINARY_ACCOUNT,
      PRELIMINARY_ACCOUNT.applications[0]!.id,
      'approved',
    );
    expect(next.applications[0]?.status).toBe('approved');
    expect(showPreliminaryLimit(next)).toBe(false);
  });
});
