import { useEffect, useMemo, useState } from 'react';
import {
  accountForScenario,
  APPLICATION_CARD_STATUSES,
  APPLICATION_STATUS_LABELS,
  cloneAccount,
  DEMO_BANK_ACCOUNTS,
  inferProfileDocumentsState,
  PROFILE_DOCUMENTS_STATE_LABELS,
  SCENARIO_LABELS,
  withApplicationStatus,
  withProfileDocumentsState,
  type Advance,
  type AdvanceApplication,
  type AdvanceStatus,
  type ProfileDocumentsStateId,
  type PrototypeScenario,
} from '@/data/mockData';
import {
  DOCUMENT_LAYOUT_LABELS,
  type DocumentLayoutId,
} from '@/lib/documentLayouts';
import { formatNumber } from '@/lib/format';
import { archiveTableRows, dashboardTableRows, findDashboardItem } from '@/lib/status';
import {
  DEFAULT_AMOUNT,
  DEFAULT_BALANCED_SHARE,
  DEFAULT_DEFERRAL_QUARTERS,
  DEFAULT_MONTHS,
  FAST_REPAYMENT_SHARE,
} from '@/lib/financialCalculations';
import { usePrototype } from '@/state/PrototypeContext';

const PANEL_COLLAPSED_KEY = 'kofi-prototype-panel-collapsed';
const DOC_LAYOUTS = Object.keys(DOCUMENT_LAYOUT_LABELS) as DocumentLayoutId[];
const QUARTERS = [1, 2, 3, 4] as const;

/** Labels aligned to Figma Page 1 §02 frames (not legacy scenario names). */
const DASHBOARD_SCENARIOS: PrototypeScenario[] = [
  'empty',
  'default',
  'all-statuses',
  'exhausted',
  'first-approved',
  'needs-documents',
  'needs-bank',
  'rejected',
];

const DASHBOARD_LABELS: Partial<Record<PrototypeScenario, string>> = {
  /** `83:11996` First Application Pending */
  empty: 'Новый клиент',
  /** One active advance, partially used limit */
  default: 'Частичный лимит',
  /** `12:11094` Dashboard / Default — multi-status table */
  'all-statuses': 'Все статусы',
  exhausted: 'Лимит исчерпан',
  'first-approved': 'Первая заявка одобрена',
  'needs-documents': 'Нужны документы',
  'needs-bank': 'Нужны реквизиты',
  rejected: 'Отказ',
};

const ADVANCE_DETAIL_STATUSES: AdvanceStatus[] = ['active', 'overdue', 'archived'];
/** Figma §07 + `12:11094` — без внутренних needs_documents / needs_bank_details. */
const APPLICATION_DETAIL_STATUSES = [...APPLICATION_CARD_STATUSES];

const PROFILE_DOC_STATES: ProfileDocumentsStateId[] = [
  'missing',
  'under-review',
  'partially-rejected',
  'verified',
];

type ControlChip = {
  id: string;
  label: string;
  active: boolean;
  onSelect: () => void;
};

function readCollapsed(): boolean {
  try {
    return localStorage.getItem(PANEL_COLLAPSED_KEY) === '1';
  } catch {
    return false;
  }
}

function writeCollapsed(collapsed: boolean) {
  try {
    localStorage.setItem(PANEL_COLLAPSED_KEY, collapsed ? '1' : '0');
  } catch {
    /* ignore */
  }
}

function chipClass(active: boolean) {
  return [
    'rounded-md border px-2.5 py-1 text-[12px] font-medium transition-colors',
    active
      ? 'border-brand bg-brand/10 text-brand'
      : 'border-border bg-white text-ink hover:border-brand/40',
  ].join(' ');
}

function quarterLabel(q: number) {
  if (q === 1) return '1 кв.';
  return `${q} кв.`;
}

function advanceStatusSeed(status: AdvanceStatus): Advance | null {
  if (status === 'active') return accountForScenario('default').advances[0] ?? null;
  if (status === 'overdue') return accountForScenario('overdue').advances[0] ?? null;
  if (status === 'archived') return accountForScenario('default').archived[0] ?? null;
  return null;
}

function mergeAdvanceVariant(currentId: string, seed: Advance): Advance {
  return { ...seed, id: currentId };
}

export function PrototypeControls() {
  const {
    scenario,
    setScenario,
    resetDemoState,
    resetCurrentScreen,
    isAuthenticated,
    logout,
    setPage,
    account,
    updateAccount,
    clearInformerDismissal,
    page,
    selectedAdvanceId,
    documentLayout,
    setDocumentLayout,
    advanceStep,
    setAmountInput,
    months,
    setMonths,
    method,
    setMethod,
    setBalancedShare,
    deferralQuarters,
    setDeferralQuarters,
    profileTab,
    setProfileTab,
    earlyRepaymentId,
    earlyRepaymentView,
    setEarlyRepaymentView,
    confirmEarlyFullRepayment,
  } = usePrototype();

  const [collapsed, setCollapsed] = useState(readCollapsed);
  const onLanding = page === 'landing' || page === 'landing-zvonko';
  const onEarlyRepayment = Boolean(
    isAuthenticated && page === 'advances' && selectedAdvanceId && earlyRepaymentId,
  );
  const selectedQuarters = Math.min(4, Math.max(1, Math.round(months / 3)));

  const screenTitle = useMemo(() => {
    if (!isAuthenticated) {
      if (onLanding) return 'Лендинг';
      if (page === 'login') return 'Вход';
      if (page === 'register' || page === 'register-invalid') return 'Регистрация';
      if (page === 'set-password') return 'Новый пароль';
      return 'Публичные экраны';
    }
    if (onEarlyRepayment) return 'Досрочное погашение';
    if (page === 'dashboard') return 'Личный кабинет';
    if (page === 'archive') return 'Архив';
    if (page === 'advances' && selectedAdvanceId) return 'Деталь аванса / заявки';
    if (page === 'advances') return 'Мои авансы';
    if (page === 'new-advance') {
      if (advanceStep === 2) return 'Новый аванс · документы';
      if (advanceStep === 3) return 'Новый аванс · реквизиты';
      if (advanceStep === 'confirmation') return 'Новый аванс · подтверждение';
      return 'Новый аванс · калькулятор';
    }
    if (page === 'profile') {
      return profileTab === 'personal' ? 'Профиль · документы' : 'Профиль · реквизиты';
    }
    return 'Кабинет';
  }, [
    advanceStep,
    isAuthenticated,
    onEarlyRepayment,
    onLanding,
    page,
    profileTab,
    selectedAdvanceId,
  ]);

  const controls = useMemo((): ControlChip[] => {
    if (!isAuthenticated) return [];
    if (onEarlyRepayment) return [];

    if (page === 'dashboard') {
      return DASHBOARD_SCENARIOS.map((key) => ({
        id: key,
        label: DASHBOARD_LABELS[key] ?? SCENARIO_LABELS[key],
        active: scenario === key,
        onSelect: () => setScenario(key, { inPlace: true }),
      }));
    }

    if (page === 'archive') {
      const filledSeed = cloneAccount(accountForScenario('default'));
      const filledArchived = filledSeed.archived;
      const filledRejected = filledSeed.applications.filter((a) => a.status === 'rejected');
      const isEmpty = archiveTableRows(account).length === 0;
      return [
        {
          id: 'archive-empty',
          label: 'Архив пуст',
          active: isEmpty,
          onSelect: () =>
            updateAccount((prev) => ({
              ...prev,
              archived: [],
              applications: prev.applications.filter((a) => a.status !== 'rejected'),
            })),
        },
        {
          id: 'archive-filled',
          label: 'Архив заполнен',
          active: !isEmpty,
          onSelect: () =>
            updateAccount((prev) => {
              const withoutRejected = prev.applications.filter((a) => a.status !== 'rejected');
              return {
                ...prev,
                archived: filledArchived,
                applications: [...filledRejected, ...withoutRejected],
              };
            }),
        },
      ];
    }

    if (page === 'new-advance' && advanceStep === 1) {
      const chips: ControlChip[] = [
        {
          id: 'calc-reset',
          label: 'Базовые условия',
          active:
            selectedQuarters === Math.round(DEFAULT_MONTHS / 3) &&
            method === 'balanced' &&
            deferralQuarters === DEFAULT_DEFERRAL_QUARTERS,
          onSelect: () => {
            setAmountInput(formatNumber(DEFAULT_AMOUNT));
            setMonths(DEFAULT_MONTHS);
            setMethod('balanced');
            setBalancedShare(DEFAULT_BALANCED_SHARE);
            setDeferralQuarters(DEFAULT_DEFERRAL_QUARTERS);
          },
        },
      ];
      for (const q of QUARTERS) {
        chips.push({
          id: `period-${q}`,
          label: quarterLabel(q),
          active: selectedQuarters === q,
          onSelect: () => setMonths(q * 3),
        });
      }
      chips.push(
        {
          id: 'method-fast',
          label: 'Быстрое',
          active: method === 'fast',
          onSelect: () => {
            setMethod('fast');
            setBalancedShare(FAST_REPAYMENT_SHARE);
          },
        },
        {
          id: 'method-balanced',
          label: 'Сбалансированное',
          active: method === 'balanced',
          onSelect: () => {
            setMethod('balanced');
            setBalancedShare(DEFAULT_BALANCED_SHARE);
          },
        },
        {
          id: 'deferral-yes',
          label: 'Отсрочка Да',
          active: deferralQuarters > 0,
          onSelect: () => setDeferralQuarters(DEFAULT_DEFERRAL_QUARTERS),
        },
        {
          id: 'deferral-no',
          label: 'Отсрочка Нет',
          active: deferralQuarters === 0,
          onSelect: () => setDeferralQuarters(0),
        },
      );
      return chips;
    }

    if (page === 'new-advance' && advanceStep === 2) {
      return DOC_LAYOUTS.map((layout) => ({
        id: layout,
        label: DOCUMENT_LAYOUT_LABELS[layout],
        active: documentLayout === layout,
        onSelect: () => setDocumentLayout(layout),
      }));
    }

    if (page === 'advances' && !selectedAdvanceId) {
      const listRows = dashboardTableRows(account).filter((row) => row.status !== 'archived');
      const isEmpty = listRows.length === 0;
      return [
        {
          id: 'advances-empty',
          label: 'Список пуст',
          active: isEmpty,
          onSelect: () =>
            updateAccount((prev) => ({
              ...prev,
              advances: [],
              // Keep rejected apps (archive only); drop list-visible applications.
              applications: prev.applications.filter((a) => a.status === 'rejected'),
            })),
        },
        {
          id: 'advances-filled',
          label: 'Список заполнен',
          active: !isEmpty,
          onSelect: () => setScenario('default', { inPlace: true }),
        },
      ];
    }

    if (page === 'advances' && selectedAdvanceId) {
      const selected = findDashboardItem(account, selectedAdvanceId);
      if (selected?.kind === 'advance') {
        const advance = selected.item;
        return ADVANCE_DETAIL_STATUSES.map((status) => ({
          id: status,
          label:
            status === 'archived'
              ? 'Погашен'
              : status === 'active'
                ? 'Действующий'
                : 'Просрочен',
          active: advance.status === status,
          onSelect: () => {
            const seed = advanceStatusSeed(status);
            if (!seed) return;
            const nextAdvance = mergeAdvanceVariant(advance.id, seed);
            updateAccount((prev) => {
              if (status === 'archived') {
                return {
                  ...prev,
                  advances: prev.advances.filter((a) => a.id !== advance.id),
                  archived: [
                    nextAdvance,
                    ...prev.archived.filter((a) => a.id !== advance.id),
                  ],
                };
              }
              return {
                ...prev,
                advances: prev.advances.map((a) => (a.id === advance.id ? nextAdvance : a)),
                archived: prev.archived.map((a) => (a.id === advance.id ? nextAdvance : a)),
              };
            });
          },
        }));
      }
      if (selected?.kind === 'application') {
        const app = selected.item as AdvanceApplication;
        return APPLICATION_DETAIL_STATUSES.map((status) => ({
          id: status,
          label: APPLICATION_STATUS_LABELS[status],
          // Internal needs_* flows surface as «Одобрена» — highlight that chip.
          active:
            app.status === status ||
            (status === 'approved' &&
              (app.status === 'needs_documents' || app.status === 'needs_bank_details')),
          onSelect: () => {
            clearInformerDismissal(app.id);
            updateAccount((prev) => withApplicationStatus(prev, app.id, status));
          },
        }));
      }
    }

    if (page === 'profile') {
      if (profileTab === 'personal') {
        const activeState = inferProfileDocumentsState(account.documents);
        return PROFILE_DOC_STATES.map((state) => ({
          id: `docs-${state}`,
          label: PROFILE_DOCUMENTS_STATE_LABELS[state],
          active: activeState === state,
          onSelect: () => {
            setProfileTab('personal');
            updateAccount((prev) => withProfileDocumentsState(prev, state));
          },
        }));
      }

      const count = account.bankAccounts.length;
      return [
        {
          id: 'bank-empty',
          label: 'Нет реквизитов',
          active: count === 0,
          onSelect: () => {
            setProfileTab('requisites');
            setScenario('profile-bank-empty', { inPlace: true });
          },
        },
        {
          id: 'bank-one',
          label: 'Один счёт',
          active: count === 1,
          onSelect: () => {
            setProfileTab('requisites');
            updateAccount((prev) => ({
              ...prev,
              bankAccounts: [
                cloneAccount({ ...prev, bankAccounts: DEMO_BANK_ACCOUNTS }).bankAccounts[0]!,
              ],
            }));
          },
        },
        {
          id: 'bank-several',
          label: 'Несколько счетов',
          active: count >= 2,
          onSelect: () => {
            setProfileTab('requisites');
            updateAccount((prev) => ({
              ...prev,
              bankAccounts: cloneAccount({ ...prev, bankAccounts: DEMO_BANK_ACCOUNTS })
                .bankAccounts,
            }));
          },
        },
      ];
    }

    return [];
  }, [
    account,
    advanceStep,
    clearInformerDismissal,
    deferralQuarters,
    documentLayout,
    isAuthenticated,
    method,
    onEarlyRepayment,
    page,
    profileTab,
    scenario,
    selectedAdvanceId,
    selectedQuarters,
    setAmountInput,
    setBalancedShare,
    setDeferralQuarters,
    setDocumentLayout,
    setMethod,
    setMonths,
    setProfileTab,
    setScenario,
    updateAccount,
  ]);

  const earlyRepaymentChips = useMemo((): ControlChip[] => {
    if (!onEarlyRepayment) return [];
    return [
      {
        id: 'early-full-repay',
        label: 'Отметить полное погашение',
        active: true,
        onSelect: confirmEarlyFullRepayment,
      },
      {
        id: 'early-loading',
        label: 'Показать загрузку',
        active: earlyRepaymentView === 'loading',
        onSelect: () =>
          setEarlyRepaymentView(earlyRepaymentView === 'loading' ? 'default' : 'loading'),
      },
      {
        id: 'early-error',
        label: 'Показать ошибку',
        active: earlyRepaymentView === 'error',
        onSelect: () =>
          setEarlyRepaymentView(earlyRepaymentView === 'error' ? 'default' : 'error'),
      },
    ];
  }, [
    confirmEarlyFullRepayment,
    earlyRepaymentView,
    onEarlyRepayment,
    setEarlyRepaymentView,
  ]);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      writeCollapsed(next);
      return next;
    });
  };

  /**
   * QA-10: sit over the left sidebar (270px), not over main CTAs / sticky summary.
   * Wrapper is pointer-events-none; only the panel/pill captures clicks.
   * Extra bottom padding on <main> keeps stacked CTAs scrollable above the panel.
   */
  useEffect(() => {
    const main = document.querySelector('main');
    if (!main) return;
    const pad = collapsed ? '4rem' : '12rem';
    main.style.paddingBottom = pad;
    return () => {
      main.style.paddingBottom = '';
    };
  }, [collapsed, page]);

  if (collapsed) {
    return (
      <div className="pointer-events-none fixed bottom-3 left-3 z-50">
        <button
          type="button"
          className="pointer-events-auto rounded-full border border-border bg-white/95 px-4 py-2 text-[12px] font-medium text-ink shadow-card backdrop-blur"
          onClick={toggleCollapsed}
        >
          Прототип · {screenTitle}
        </button>
      </div>
    );
  }

  const chromeButtonClass =
    'rounded-md border border-border bg-white px-2.5 py-1 text-[12px] font-medium text-ink';

  return (
    <div className="pointer-events-none fixed bottom-3 left-3 z-50 w-[min(254px,calc(100vw-1.5rem))]">
      <div className="pointer-events-auto flex max-h-[min(42vh,340px)] flex-col gap-2 overflow-y-auto rounded-2xl border border-border bg-white/95 px-3 py-2 shadow-card backdrop-blur">
        {/* Chrome: panel title + controller actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
            {screenTitle}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {isAuthenticated ? (
              <button type="button" className={chromeButtonClass} onClick={resetCurrentScreen}>
                Сброс экрана
              </button>
            ) : null}
            <button type="button" className={chromeButtonClass} onClick={toggleCollapsed}>
              Скрыть
            </button>
            {isAuthenticated ? (
              <button type="button" className={chromeButtonClass} onClick={logout}>
                Выйти
              </button>
            ) : null}
            <button type="button" className={chromeButtonClass} onClick={resetDemoState}>
              Сброс демо
            </button>
          </div>
        </div>

        {/* Screen states: contextual demo chips only */}
        <div className="flex flex-col gap-2">
          {isAuthenticated ? (
            onEarlyRepayment ? (
              <>
                <div>
                  <p className="text-[12px] font-semibold leading-4 text-ink">
                    Подтверждение погашения
                  </p>
                  <p className="mt-1 text-[10px] leading-snug text-muted">
                    После поступления средств статус аванса в личном кабинете обновится. Для демо
                    можно отметить полное погашение тела долга.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {earlyRepaymentChips.map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      className={chipClass(chip.active)}
                      onClick={chip.onSelect}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                {controls.length > 0 ? (
                  controls.map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      className={chipClass(chip.active)}
                      onClick={chip.onSelect}
                    >
                      {chip.label}
                    </button>
                  ))
                ) : (
                  <span className="text-[12px] text-muted">Нет дополнительных состояний</span>
                )}
              </div>
            )
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                className={chromeButtonClass}
                onClick={() => setPage('landing')}
              >
                Лендинг
              </button>
              <button
                type="button"
                className={chromeButtonClass}
                onClick={() => setPage('landing-zvonko')}
              >
                Лендинг Звонко
              </button>
              <button type="button" className={chromeButtonClass} onClick={() => setPage('login')}>
                Вход
              </button>
              <button
                type="button"
                className={chromeButtonClass}
                onClick={() => setPage('register')}
              >
                Регистрация
              </button>
              <p className="max-w-[280px] text-[10px] leading-snug text-muted">
                {onLanding
                  ? 'Кнопки лендинга → регистрация/вход. Восстановление пароля: #/set-password.'
                  : 'Ошибка входа: server@error.test. Ошибка регистрации: ServerErr1. Недействительное приглашение: #/register-invalid.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
