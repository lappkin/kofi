import {
  ADVANCE_STATUS_LABELS,
  APPLICATION_STATUS_LABELS,
  incompleteApplication,
  type AccountSnapshot,
  type Advance,
  type AdvanceApplication,
  type AdvanceStatus,
  type ApplicationStatus,
} from '@/data/mockData';
import { DAILY_RATE_PERCENT } from '@/lib/financialCalculations';

export { incompleteApplication };

/** Статусы строк таблицы ЛК (заявки + авансы, включая overdue / repaid). */
export type TableStatus = AdvanceStatus | ApplicationStatus;

export type StatusTone = 'success' | 'neutral' | 'warning' | 'error' | 'muted';

export const TABLE_STATUS_LABELS: Record<TableStatus, string> = {
  ...ADVANCE_STATUS_LABELS,
  ...APPLICATION_STATUS_LABELS,
};

export function statusTone(status: TableStatus): StatusTone {
  switch (status) {
    case 'active':
    case 'approved':
      return 'success';
    case 'under_review':
      return 'neutral';
    case 'needs_documents':
    case 'needs_bank_details':
    case 'awaiting_signature':
      return 'warning';
    case 'rejected':
    case 'overdue':
      return 'error';
    case 'archived':
    case 'repaid':
      // Figma §07 Advance Details / Repaid — success green «Погашен».
      return 'success';
  }
}

/** Действия, доступные для строки / карточки по статусу. */
export type StatusAction =
  | 'view'
  | 'request_advance'
  | 'continue_documents'
  | 'continue_bank'
  | 'repay'
  | 'confirm_terms';

export function actionsForStatus(status: TableStatus): StatusAction[] {
  switch (status) {
    case 'active':
    case 'overdue':
      return ['view', 'repay'];
    case 'archived':
    case 'repaid':
      return ['view'];
    case 'under_review':
      return ['view'];
    case 'approved':
      return ['view', 'confirm_terms'];
    case 'awaiting_signature':
      return ['view', 'confirm_terms'];
    case 'rejected':
      return ['view', 'request_advance'];
    case 'needs_documents':
      return ['view', 'continue_documents'];
    case 'needs_bank_details':
      return ['view', 'continue_bank'];
  }
}

export function canPerformAction(status: TableStatus, action: StatusAction): boolean {
  return actionsForStatus(status).includes(action);
}

/** Предварительный лимит: нет выданных авансов и есть заявка на рассмотрении. */
export function showPreliminaryLimit(account: AccountSnapshot): boolean {
  return (
    account.advances.length === 0 &&
    account.applications.some((app) => app.status === 'under_review')
  );
}

export type AdvanceTableRow = {
  id: string;
  kind: 'advance' | 'application';
  agreement: string;
  date: string;
  status: TableStatus;
  originalAmount: number;
  /** `null` — ещё нет суммы к погашению (заявка). */
  outstanding: number | null;
  dailyRatePercent: number;
  userRevenueShare: number;
  /** Дата погашения для архивной таблицы; `null` → «—». */
  repaymentDate: string | null;
};

export function rowFromAdvance(advance: Advance): AdvanceTableRow {
  return {
    id: advance.id,
    kind: 'advance',
    agreement: advance.agreement,
    date: advance.date,
    status: advance.status,
    originalAmount: advance.originalAmount,
    outstanding: advance.outstanding,
    dailyRatePercent: advance.dailyRatePercent,
    userRevenueShare: advance.userRevenueShare,
    repaymentDate: advance.expectedRepaymentDate,
  };
}

export function rowFromApplication(app: AdvanceApplication): AdvanceTableRow {
  return {
    id: app.id,
    kind: 'application',
    agreement: app.agreement ?? '—',
    date: app.agreement ? app.createdAt : '—',
    status: app.status,
    originalAmount: app.amount,
    outstanding: null,
    dailyRatePercent: DAILY_RATE_PERCENT,
    userRevenueShare: app.method === 'fast' ? 0 : app.balancedShare,
    repaymentDate: null,
  };
}

/** Заявки сверху, затем действующие авансы — как в макете «действующие заявки». */
export function dashboardTableRows(
  account: AccountSnapshot,
  options?: { includeArchived?: boolean; hideRejectedApplications?: boolean },
): AdvanceTableRow[] {
  const applications = options?.hideRejectedApplications
    ? account.applications.filter((app) => app.status !== 'rejected')
    : account.applications;
  return [
    ...applications.map(rowFromApplication),
    ...account.advances.map(rowFromAdvance),
    ...(options?.includeArchived ? account.archived.map(rowFromAdvance) : []),
  ];
}

/**
 * Архив авансов (Figma `35:19264`): погашенные соглашения + отклонённые заявки.
 * Погашенные сверху, затем отказы.
 */
export function archiveTableRows(account: AccountSnapshot): AdvanceTableRow[] {
  const rejected = account.applications
    .filter((app) => app.status === 'rejected')
    .map(rowFromApplication);
  return [...account.archived.map(rowFromAdvance), ...rejected];
}

export function findDashboardItem(
  account: AccountSnapshot,
  id: string,
): { kind: 'advance'; item: Advance } | { kind: 'application'; item: AdvanceApplication } | null {
  const advance = [...account.advances, ...account.archived].find((row) => row.id === id);
  if (advance) return { kind: 'advance', item: advance };
  const application = account.applications.find((row) => row.id === id);
  if (application) return { kind: 'application', item: application };
  return null;
}
