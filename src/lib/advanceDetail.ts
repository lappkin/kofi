import type {
  AccountSnapshot,
  Advance,
  AdvanceApplication,
  AdvanceStatus,
  AdvanceTransaction,
  ApplicationStatus,
} from '@/data/mockData';
import { formatRuToday, sortTransactionsNewestFirst } from '@/data/mockData';
import { canPerformAction, type TableStatus } from '@/lib/status';

export type AdvanceDetailActions = {
  canConfirmConditions: boolean;
  canChangeConditions: boolean;
  canSubmitConditionChange: boolean;
  canContinueDocuments: boolean;
  canContinueBank: boolean;
  canEarlyRepay: boolean;
};

/** Доступность действий карточки — через правила `status.ts`. */
export function detailActionsForStatus(
  status: TableStatus,
  outstanding?: number | null,
): AdvanceDetailActions {
  const canConfirm = canPerformAction(status, 'confirm_terms');
  const canRepay = canPerformAction(status, 'repay') && (outstanding == null || outstanding > 0);
  return {
    canConfirmConditions: canConfirm,
    canChangeConditions: canConfirm,
    canSubmitConditionChange: canConfirm,
    canContinueDocuments: canPerformAction(status, 'continue_documents'),
    canContinueBank: canPerformAction(status, 'continue_bank'),
    canEarlyRepay: canRepay,
  };
}

/** Алиас для карточки выданного аванса (в т.ч. архивного — без действий). */
export function actionsForAdvance(status: AdvanceStatus, outstanding: number): AdvanceDetailActions {
  return detailActionsForStatus(status, outstanding);
}

export function actionsForApplication(status: ApplicationStatus): AdvanceDetailActions {
  return detailActionsForStatus(status);
}

export function findAdvance(account: AccountSnapshot, id: string): Advance | undefined {
  return account.advances.find((a) => a.id === id) ?? account.archived.find((a) => a.id === id);
}

/**
 * Переносит в `archived` авансы со статусом `archived` или с нулевым остатком.
 * Активный список (`advances`) архивных не содержит.
 */
export function reconcileAccountArchives(account: AccountSnapshot): AccountSnapshot {
  const stay: Advance[] = [];
  const moved: Advance[] = [];

  for (const advance of account.advances) {
    if (advance.outstanding <= 0 || advance.status === 'archived' || advance.status === 'repaid') {
      moved.push({
        ...advance,
        status: 'archived',
        outstanding: Math.max(0, advance.outstanding),
      });
    } else {
      stay.push(advance);
    }
  }

  const archived = [
    ...moved,
    ...account.archived
      .filter((a) => !moved.some((m) => m.id === a.id))
      .map((a) =>
        a.status === 'archived' || a.status === 'repaid'
          ? { ...a, status: 'archived' as const }
          : a,
      ),
  ];

  if (moved.length === 0 && archived.length === account.archived.length) {
    const unchanged = archived.every((a, i) => a === account.archived[i]);
    if (unchanged) return account;
  }

  return withRecalculatedTotals({
    ...account,
    advances: stay,
    archived,
  });
}

export function principalRepaid(advance: Advance): number {
  return Math.max(0, advance.originalAmount - advance.outstanding);
}

export function repaymentProgressRatio(advance: Advance): number {
  if (advance.originalAmount <= 0) return 0;
  return Math.min(1, principalRepaid(advance) / advance.originalAmount);
}

export function deferralLabel(quarters: number): string {
  if (quarters <= 0) return 'Нет';
  if (quarters === 1) return '1 квартал';
  return `${quarters} квартала`;
}

export function periodLabel(quarters: number): string {
  if (quarters === 1) return '1 квартал';
  if (quarters >= 2 && quarters <= 4) return `${quarters} квартала`;
  return `${quarters} кварталов`;
}

export type AdvanceDocItem = {
  id: string;
  name: string;
  meta: string;
};

/** Документы карточки: для выданного аванса — договор; для заявки — шаблон. */
export function documentsForAdvance(advance: Advance): AdvanceDocItem[] {
  if (advance.status === 'archived' || advance.transactions.some((t) => t.type === 'issue')) {
    return [
      {
        id: `${advance.id}-contract`,
        name: `Договор факторинга № ${advance.agreement}.pdf`,
        meta: 'PDF · 1,2 МБ',
      },
      {
        id: `${advance.id}-addendum`,
        name: 'Дополнительное соглашение №1.pdf',
        meta: 'PDF · 310 КБ',
      },
      {
        id: `${advance.id}-act`,
        name: 'Акт сверки.pdf',
        meta: 'PDF · 180 КБ',
      },
    ];
  }
  return [{ id: `${advance.id}-template`, name: 'Шаблон договора.pdf', meta: 'PDF · шаблон' }];
}

export function documentsForApplication(app: AdvanceApplication): AdvanceDocItem[] {
  return [{ id: `${app.id}-template`, name: 'Шаблон договора.pdf', meta: 'PDF · шаблон' }];
}

/** Пересчёт агрегатов кабинета из списка активных авансов (без новых формул). */
export function withRecalculatedTotals(account: AccountSnapshot): AccountSnapshot {
  const principal = account.advances.reduce((sum, a) => sum + a.outstanding, 0);
  return {
    ...account,
    usedLimit: principal,
    availableLimit: Math.max(0, account.preliminaryLimit - principal),
    outstanding: principal,
    principal,
  };
}

/**
 * Демо-полное погашение тела: перевод в архив со статусом `archived`.
 * Сумма = текущий outstanding; проценты не начисляем (как в макете — уточнить у менеджера).
 */
export function applyDemoFullRepayment(
  account: AccountSnapshot,
  advanceId: string,
): AccountSnapshot {
  const advance = account.advances.find((a) => a.id === advanceId);
  if (!advance || advance.outstanding <= 0) return account;

  const principal = advance.outstanding;
  const tx: AdvanceTransaction = {
    id: `tx-${advanceId}-early-${Date.now()}`,
    date: formatRuToday(),
    type: 'repayment',
    amount: principal,
    principal,
    interest: null,
  };

  const repaid: Advance = {
    ...advance,
    outstanding: 0,
    status: 'archived',
    transactions: sortTransactionsNewestFirst([tx, ...advance.transactions]),
  };

  return withRecalculatedTotals({
    ...account,
    advances: account.advances.filter((a) => a.id !== advanceId),
    archived: [repaid, ...account.archived.filter((a) => a.id !== advanceId)],
  });
}
