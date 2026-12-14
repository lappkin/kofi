import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  accountForScenario,
  cloneAccount,
  createInitialAccount,
  createRegisteredClientAccount,
  formatRuToday,
  incompleteApplication,
  isDemoClientEmail,
  isSubsequentAdvanceFlow,
  type AccountSnapshot,
  type AdvanceApplication,
  type BankAccount,
  type PrototypeScenario,
  type UploadedDocument,
} from '@/data/mockData';
import {
  authEmailKey,
  clearAuthSession,
  defaultAuthSession,
  readAuthSession,
  writeAuthSession,
  type AuthSession,
} from '@/lib/authSession';
import {
  DEFAULT_AMOUNT,
  DEFAULT_BALANCED_SHARE,
  DEFAULT_DEFERRAL_QUARTERS,
  DEFAULT_MONTHS,
  calculateSummary,
  type CalculatorSummary,
  type RepaymentMethod,
} from '@/lib/financialCalculations';
import { applyDemoFullRepayment, reconcileAccountArchives } from '@/lib/advanceDetail';
import { formatNumber, parseLooseNumber } from '@/lib/format';
import {
  hashForRoute,
  isAuthPage,
  isPublicPage,
  parseLocationHash,
  routesEqual,
  type AppPage,
  type RouteState,
} from '@/lib/navigation';
import {
  ALL_DOC_SLOT_IDS,
  slotsForLayout,
  type DocSlotId,
  type DocumentLayoutId,
} from '@/lib/documentLayouts';
import type { AdvanceFlowStep } from '@/components/AdvanceStepper';

export type AuthActionResult =
  | { ok: true }
  | { ok: false; error: string; field?: 'email' | 'password' | 'form' };

export type { AppPage, DocSlotId };
export type DocSlotState = {
  status: 'empty' | 'uploading' | 'uploaded' | 'error';
  fileName?: string;
  fileSize?: number;
  progressPercent?: number;
  errorMessage?: string;
  /** Доп. подпись статуса ошибки (макет Invalid File Format). */
  statusLabel?: string;
};
export type AdvanceWizardStep = AdvanceFlowStep | 'confirmation' | 'submission-error';
export type ProfileBankView = 'ready' | 'loading' | 'load-error';

/** Demo states for Early Repayment (Figma §08). Controlled via PrototypeControls. */
export type EarlyRepaymentViewState = 'default' | 'copied' | 'loading' | 'error';
export type ProfileTab = 'personal' | 'requisites';
export type CalculationStatus = 'ready' | 'loading' | 'error';

function createEmptyDocSlots(): Record<DocSlotId, DocSlotState> {
  return Object.fromEntries(ALL_DOC_SLOT_IDS.map((id) => [id, { status: 'empty' as const }])) as Record<
    DocSlotId,
    DocSlotState
  >;
}

const EMPTY_DOC_SLOTS = createEmptyDocSlots();
const FORMAT_ERROR_DETAIL = 'Загрузите файл в формате JPG, JPEG, PNG или PDF.';
const FORMAT_ERROR_STATUS =
  'Не удалось загрузить файл. Проверьте формат и размер, затем попробуйте снова.';
const SIZE_ERROR_DETAIL = 'Размер файла превышает 10 МБ';

const ACCEPTED_DOC_EXT = new Set(['jpg', 'jpeg', 'png', 'pdf']);

/** Демо: сумма 111 111 → ошибка расчёта (Figma Calculation Error). */
export const DEMO_CALC_FAIL_AMOUNT = 111_111;
/** Демо: счёт …1111 → ошибка отправки заявки (Figma Submit Error). */
export const DEMO_SUBMIT_FAIL_ACCOUNT_SUFFIX = '1111';
/** Демо: счёт …0000 → ошибка сохранения реквизитов (Figma `120:14276`). */
export const DEMO_BANK_SAVE_FAIL_ACCOUNT_SUFFIX = '0000';
/** Демо: счёт …9999 → ошибка смены основных (Figma `120:14699`). */
export const DEMO_BANK_PRIMARY_FAIL_ACCOUNT_SUFFIX = '9999';
/** Демо: счёт …8888 → ошибка загрузки списка реквизитов (Figma `120:15109`). */
export const DEMO_BANK_LOAD_FAIL_ACCOUNT_SUFFIX = '8888';

export type ProfileBankFeedback =
  | 'none'
  | 'primary-changed'
  | 'add-success'
  | 'edit-success'
  | 'primary-error';

const DEMO_STORAGE_KEY = 'kofi-credo-demo-state';
const DEMO_STORAGE_VERSION = 1;
const OUT_OF_SCOPE_TOAST = 'Не является частью прототипа';
const TOAST_VISIBLE_MS = 3500;
const TOAST_EXIT_MS = 200;

export type ToastState = { message: string; open: boolean };

type PersistedDemoState = {
  version: number;
  scenario: PrototypeScenario;
  account: AccountSnapshot;
};

const SCENARIOS: PrototypeScenario[] = [
  'default',
  'empty',
  'exhausted',
  'first-approved',
  'needs-documents',
  'needs-bank',
  'overdue',
  'all-statuses',
  'profile-bank-empty',
  'rejected',
];

/** Legacy force-error scenarios — folded into in-flow triggers; treat as default. */
const LEGACY_ERROR_SCENARIOS = new Set([
  'invalid-amount',
  'empty-amount',
  'below-min-amount',
  'above-max-amount',
  'calculator-loading',
  'calculation-failure',
  'submission-failure',
  'docs-invalid-format',
  'profile-bank-loading',
  'profile-bank-load-error',
]);

/** Former top-level docs layout scenarios — switcher lives in PrototypeControls. */
const LEGACY_DOCS_LAYOUT_SCENARIOS = new Set([
  'docs-ie-foreign',
  'docs-le-ru',
  'docs-le-foreign',
]);

/** Legacy demo id — merged into «Новый клиент» (`empty` / Figma `83:11996`). */
function normalizeScenarioId(value: unknown): PrototypeScenario | null {
  if (value === 'preliminary') return 'empty';
  if (typeof value === 'string' && LEGACY_DOCS_LAYOUT_SCENARIOS.has(value)) {
    return 'needs-documents';
  }
  if (typeof value === 'string' && LEGACY_ERROR_SCENARIOS.has(value)) return 'default';
  if (typeof value === 'string' && (SCENARIOS as string[]).includes(value)) {
    return value as PrototypeScenario;
  }
  return null;
}

function isAccountSnapshot(value: unknown): value is AccountSnapshot {
  if (!value || typeof value !== 'object') return false;
  const snap = value as AccountSnapshot;
  return (
    typeof snap.preliminaryLimit === 'number' &&
    typeof snap.totalLimit === 'number' &&
    typeof snap.availableLimit === 'number' &&
    Array.isArray(snap.advances) &&
    Array.isArray(snap.archived) &&
    Array.isArray(snap.bankAccounts) &&
    Array.isArray(snap.documents) &&
    Array.isArray(snap.applications) &&
    snap.user != null &&
    snap.client != null
  );
}

function readPersistedDemo(): PersistedDemoState | null {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const state = parsed as PersistedDemoState;
    if (state.version !== DEMO_STORAGE_VERSION) return null;
    const scenario = normalizeScenarioId(state.scenario);
    if (!scenario) return null;
    if (!isAccountSnapshot(state.account)) return null;
    return { ...state, scenario };
  } catch {
    return null;
  }
}

function writePersistedDemo(scenario: PrototypeScenario, account: AccountSnapshot): void {
  try {
    const payload: PersistedDemoState = {
      version: DEMO_STORAGE_VERSION,
      scenario,
      account,
    };
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    /* ignore quota / private mode */
  }
}

function clearPersistedDemo(): void {
  try {
    localStorage.removeItem(DEMO_STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

function readInitialRoute(isAuthenticated: boolean): RouteState {
  if (typeof window === 'undefined') {
    return { page: isAuthenticated ? 'dashboard' : 'login', selectedAdvanceId: null };
  }
  const route = parseLocationHash();
  if (!isAuthenticated && !isPublicPage(route.page)) {
    return { page: 'login', selectedAdvanceId: null };
  }
  if (isAuthenticated && isAuthPage(route.page)) {
    return { page: 'dashboard', selectedAdvanceId: null };
  }
  if (!window.location.hash) {
    return { page: isAuthenticated ? 'dashboard' : 'login', selectedAdvanceId: null };
  }
  return route;
}

function createBootstrapState(): { scenario: PrototypeScenario; account: AccountSnapshot } {
  const persisted = readPersistedDemo();
  if (persisted) {
    return { scenario: persisted.scenario, account: persisted.account };
  }
  return { scenario: 'default', account: createInitialAccount() };
}

type DialogState = { type: 'none' } | { type: 'review' };

export type SetScenarioOptions = { inPlace?: boolean };

type ScreenBaseline = {
  scenario: PrototypeScenario;
  account: AccountSnapshot;
  documentLayout: DocumentLayoutId;
  docSlots: Record<DocSlotId, DocSlotState>;
  amountInput: string;
  months: number;
  method: RepaymentMethod;
  balancedShare: number;
  deferralQuarters: number;
  profileBankView: ProfileBankView;
  profileBankFeedback: ProfileBankFeedback;
  advanceStep: AdvanceWizardStep;
  draftApplicationId: string | null;
  selectedBankAccountId: string | null;
  earlyRepaymentView: EarlyRepaymentViewState;
};

function screenBaselineKey(
  page: AppPage,
  selectedAdvanceId: string | null,
  advanceStep: AdvanceWizardStep,
  earlyRepaymentId: string | null,
): string {
  if (page === 'advances' && selectedAdvanceId && earlyRepaymentId) {
    return `advances:${selectedAdvanceId}:early-repay`;
  }
  if (page === 'advances' && selectedAdvanceId) return `advances:${selectedAdvanceId}`;
  if (page === 'new-advance') return `new-advance:${String(advanceStep)}`;
  return page;
}

type PrototypeContextValue = {
  page: AppPage;
  setPage: (page: AppPage) => void;
  selectedAdvanceId: string | null;
  openAdvance: (id: string) => void;
  closeAdvance: () => void;
  scenario: PrototypeScenario;
  setScenario: (scenario: PrototypeScenario, options?: SetScenarioOptions) => void;
  account: AccountSnapshot;
  /** Точечное обновление снимка из пользовательских сценариев. */
  updateAccount: (updater: (prev: AccountSnapshot) => AccountSnapshot) => void;
  setAccount: (account: AccountSnapshot) => void;
  /** Сброс к исходным демоданным (сценарий default + сид). */
  resetDemoState: () => void;
  /** Сброс текущего экрана к состоянию на момент входа (без глобального демо-сброса). */
  resetCurrentScreen: () => void;
  isAuthenticated: boolean;
  recoveryEmail: string | null;
  login: (email: string, password: string) => AuthActionResult;
  register: (email: string, password: string) => AuthActionResult;
  setNewPassword: (email: string, password: string) => AuthActionResult;
  startPasswordRecovery: (email?: string) => void;
  logout: () => void;
  amountInput: string;
  setAmountInput: (value: string) => void;
  months: number;
  setMonths: (value: number) => void;
  method: RepaymentMethod;
  setMethod: (value: RepaymentMethod) => void;
  balancedShare: number;
  setBalancedShare: (value: number) => void;
  deferralQuarters: number;
  setDeferralQuarters: (value: number) => void;
  summary: CalculatorSummary;
  calculationStatus: CalculationStatus;
  dialog: DialogState;
  openDialog: (dialog: DialogState) => void;
  closeDialog: () => void;
  retryCalculation: () => void;
  toast: ToastState | null;
  showToast: (message: string) => void;
  showOutOfScopeToast: () => void;
  /** id заявки, для которых пользователь закрыл Informer (сессия; Q8). */
  dismissedInformerIds: string[];
  dismissInformer: (applicationId: string) => void;
  clearInformerDismissal: (applicationId: string) => void;
  advanceStep: AdvanceWizardStep;
  /** true — упрощённый сценарий последующей заявки (без документов / степпера 05.2). */
  isSubsequentAdvance: boolean;
  draftApplicationId: string | null;
  documentLayout: DocumentLayoutId;
  setDocumentLayout: (layout: DocumentLayoutId) => void;
  docSlots: Record<DocSlotId, DocSlotState>;
  documentsError: string | null;
  selectedBankAccountId: string | null;
  bankError: string | null;
  profileBankView: ProfileBankView;
  setProfileBankView: (view: ProfileBankView) => void;
  profileBankFeedback: ProfileBankFeedback;
  setProfileBankFeedback: (feedback: ProfileBankFeedback) => void;
  profileTab: ProfileTab;
  setProfileTab: (tab: ProfileTab) => void;
  /** Active early-repayment demo screen (advance id), or null. */
  earlyRepaymentId: string | null;
  earlyRepaymentView: EarlyRepaymentViewState;
  openEarlyRepayment: (advanceId: string) => void;
  closeEarlyRepayment: () => void;
  setEarlyRepaymentView: (view: EarlyRepaymentViewState) => void;
  /** Demo: mark full principal repayment → archive. No undo/cancel. */
  confirmEarlyFullRepayment: () => void;
  startOrResumeAdvance: () => void;
  leaveAdvanceFlow: () => void;
  continueFromConditions: () => void;
  continueFromDocuments: () => void;
  simulateDocumentUpload: (slot: DocSlotId, file: File | null) => Promise<void>;
  clearDocumentSlot: (slot: DocSlotId) => void;
  setSelectedBankAccountId: (id: string) => void;
  setPrimaryBankAccount: (id: string) => void;
  addBankAccount: (
    input: Omit<BankAccount, 'id' | 'isDefault'>,
    editId?: string | null,
  ) => void;
  confirmBankRequisites: () => void;
  finishAdvanceConfirmation: () => void;
  retryAdvanceSubmission: () => void;
};

const PrototypeContext = createContext<PrototypeContextValue | null>(null);

export function PrototypeProvider({ children }: { children: ReactNode }) {
  const authBootstrap = useRef(readAuthSession()).current;
  const initialRoute = useMemo(
    () => readInitialRoute(authBootstrap.isAuthenticated),
    [authBootstrap.isAuthenticated],
  );
  const bootstrap = useRef(createBootstrapState()).current;
  const [page, setPageState] = useState<AppPage>(initialRoute.page);
  const [selectedAdvanceId, setSelectedAdvanceId] = useState<string | null>(
    initialRoute.selectedAdvanceId,
  );
  const [authSession, setAuthSession] = useState<AuthSession>(authBootstrap);
  const [scenario, setScenarioState] = useState<PrototypeScenario>(bootstrap.scenario);
  const [account, setAccountState] = useState<AccountSnapshot>(bootstrap.account);
  const [amountInput, setAmountInput] = useState(() => formatNumber(DEFAULT_AMOUNT));
  const [months, setMonths] = useState(DEFAULT_MONTHS);
  const [method, setMethod] = useState<RepaymentMethod>('balanced');
  const [balancedShare, setBalancedShare] = useState(DEFAULT_BALANCED_SHARE);
  const [deferralQuarters, setDeferralQuarters] = useState(DEFAULT_DEFERRAL_QUARTERS);
  const [dialog, setDialog] = useState<DialogState>({ type: 'none' });
  const [retryTick, setRetryTick] = useState(0);
  const [calculationStatus, setCalculationStatus] = useState<CalculationStatus>('ready');
  const calcBootstrapped = useRef(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [dismissedInformerIds, setDismissedInformerIds] = useState<string[]>([]);
  const [advanceStep, setAdvanceStep] = useState<AdvanceWizardStep>(1);
  const [draftApplicationId, setDraftApplicationId] = useState<string | null>(null);
  const [documentLayout, setDocumentLayoutState] = useState<DocumentLayoutId>('ie-ru');
  const [docSlots, setDocSlots] = useState<Record<DocSlotId, DocSlotState>>(EMPTY_DOC_SLOTS);
  const [documentsError, setDocumentsError] = useState<string | null>(null);
  const [selectedBankAccountId, setSelectedBankAccountIdState] = useState<string | null>(() => {
    const def = bootstrap.account.bankAccounts.find((b) => b.isDefault);
    return def?.id ?? bootstrap.account.bankAccounts[0]?.id ?? null;
  });
  const [bankError, setBankError] = useState<string | null>(null);
  const [profileBankView, setProfileBankView] = useState<ProfileBankView>('ready');
  const [profileTab, setProfileTab] = useState<ProfileTab>('personal');
  const [profileBankFeedback, setProfileBankFeedback] = useState<ProfileBankFeedback>('none');
  const [earlyRepaymentId, setEarlyRepaymentId] = useState<string | null>(null);
  const [earlyRepaymentView, setEarlyRepaymentViewState] =
    useState<EarlyRepaymentViewState>('default');
  const toastDismissTimer = useRef<number | null>(null);
  const toastExitTimer = useRef<number | null>(null);
  const routeRef = useRef<RouteState>(initialRoute);
  const uploadTimers = useRef<Partial<Record<DocSlotId, number>>>({});
  const screenBaselineRef = useRef<{ key: string; baseline: ScreenBaseline } | null>(null);

  const parsedAmount = parseLooseNumber(amountInput);
  const summary = useMemo(
    () =>
      calculateSummary({
        amount: parsedAmount,
        months,
        method,
        balancedShare,
        deferralQuarters,
        availableLimit: account.availableLimit,
      }),
    [
      parsedAmount,
      months,
      method,
      balancedShare,
      deferralQuarters,
      account.availableLimit,
      retryTick,
    ],
  );

  // Structural calculator params (period / method / deferral / limit) show a short loading
  // state. Amount & share update live so slider drag does not flicker the summary skeleton.
  const structuralCalcKeyRef = useRef(
    `${months}|${method}|${deferralQuarters}|${account.availableLimit}|${retryTick}`,
  );
  useEffect(() => {
    if (!calcBootstrapped.current) {
      calcBootstrapped.current = true;
      if (parsedAmount === DEMO_CALC_FAIL_AMOUNT) setCalculationStatus('error');
      else setCalculationStatus('ready');
      return;
    }

    const structuralKey = `${months}|${method}|${deferralQuarters}|${account.availableLimit}|${retryTick}`;
    const structuralChanged = structuralKey !== structuralCalcKeyRef.current;
    structuralCalcKeyRef.current = structuralKey;

    if (parsedAmount === DEMO_CALC_FAIL_AMOUNT) {
      setCalculationStatus('loading');
      const timer = window.setTimeout(() => setCalculationStatus('error'), 380);
      return () => window.clearTimeout(timer);
    }

    if (structuralChanged) {
      setCalculationStatus('loading');
      const timer = window.setTimeout(() => setCalculationStatus('ready'), 380);
      return () => window.clearTimeout(timer);
    }

    setCalculationStatus('ready');
  }, [
    amountInput,
    months,
    method,
    balancedShare,
    deferralQuarters,
    account.availableLimit,
    retryTick,
    parsedAmount,
  ]);

  const persist = useCallback((nextScenario: PrototypeScenario, nextAccount: AccountSnapshot) => {
    writePersistedDemo(nextScenario, nextAccount);
  }, []);

  const persistAuth = useCallback((next: AuthSession) => {
    setAuthSession(next);
    writeAuthSession(next);
  }, []);

  const setAccount = useCallback(
    (next: AccountSnapshot) => {
      const reconciled = reconcileAccountArchives(next);
      setAccountState(reconciled);
      persist(scenario, reconciled);
    },
    [persist, scenario],
  );

  const updateAccount = useCallback(
    (updater: (prev: AccountSnapshot) => AccountSnapshot) => {
      setAccountState((prev) => {
        const next = reconcileAccountArchives(updater(prev));
        persist(scenario, next);
        return next;
      });
    },
    [persist, scenario],
  );

  const applyRoute = useCallback((next: RouteState, mode: 'push' | 'replace' | 'none') => {
    const prev = routeRef.current;
    routeRef.current = next;
    setPageState(next.page);
    setSelectedAdvanceId(next.selectedAdvanceId);
    if (
      next.page !== 'advances' ||
      next.selectedAdvanceId !== prev.selectedAdvanceId ||
      next.selectedAdvanceId == null
    ) {
      setEarlyRepaymentId(null);
      setEarlyRepaymentViewState('default');
    }
    if (mode === 'none') return;
    const hash = hashForRoute(next.page, next.selectedAdvanceId);
    if (mode === 'replace') {
      window.history.replaceState(null, '', hash);
    } else if (window.location.hash !== hash) {
      window.history.pushState(null, '', hash);
    }
  }, []);

  const resetAdvanceWizardLocal = useCallback((nextAccount: AccountSnapshot) => {
    setAdvanceStep(1);
    setDraftApplicationId(null);
    setDocSlots(EMPTY_DOC_SLOTS);
    setDocumentsError(null);
    setBankError(null);
    const def = nextAccount.bankAccounts.find((b) => b.isDefault);
    setSelectedBankAccountIdState(def?.id ?? nextAccount.bankAccounts[0]?.id ?? null);
    for (const timer of Object.values(uploadTimers.current)) {
      if (timer != null) window.clearTimeout(timer);
    }
    uploadTimers.current = {};
  }, []);

  const resetDemoState = useCallback(() => {
    clearPersistedDemo();
    clearAuthSession();
    const nextAuth = defaultAuthSession();
    const nextAccount = createInitialAccount();
    persistAuth(nextAuth);
    setScenarioState('default');
    setAccountState(nextAccount);
    setDismissedInformerIds([]);
    applyRoute({ page: 'login', selectedAdvanceId: null }, 'replace');
    setAmountInput(formatNumber(DEFAULT_AMOUNT));
    setMonths(DEFAULT_MONTHS);
    setMethod('balanced');
    setBalancedShare(DEFAULT_BALANCED_SHARE);
    setDeferralQuarters(DEFAULT_DEFERRAL_QUARTERS);
    setDialog({ type: 'none' });
    resetAdvanceWizardLocal(nextAccount);
  }, [applyRoute, persistAuth, resetAdvanceWizardLocal]);

  const setPage = useCallback(
    (nextPage: AppPage) => {
      applyRoute({ page: nextPage, selectedAdvanceId: null }, 'push');
    },
    [applyRoute],
  );

  const openAdvance = useCallback(
    (id: string) => {
      applyRoute({ page: 'advances', selectedAdvanceId: id }, 'push');
    },
    [applyRoute],
  );

  const closeAdvance = useCallback(() => {
    applyRoute({ page: 'advances', selectedAdvanceId: null }, 'push');
  }, [applyRoute]);

  const openEarlyRepayment = useCallback((advanceId: string) => {
    setEarlyRepaymentId(advanceId);
    setEarlyRepaymentViewState('default');
  }, []);

  const closeEarlyRepayment = useCallback(() => {
    setEarlyRepaymentId(null);
    setEarlyRepaymentViewState('default');
  }, []);

  const setEarlyRepaymentView = useCallback((view: EarlyRepaymentViewState) => {
    setEarlyRepaymentViewState(view);
  }, []);

  const confirmEarlyFullRepayment = useCallback(() => {
    if (!earlyRepaymentId) return;
    updateAccount((prev) => applyDemoFullRepayment(prev, earlyRepaymentId));
    setEarlyRepaymentId(null);
    setEarlyRepaymentViewState('default');
    applyRoute({ page: 'archive', selectedAdvanceId: null }, 'push');
  }, [applyRoute, earlyRepaymentId, updateAccount]);

  useEffect(() => {
    const syncFromLocation = () => {
      const parsed = parseLocationHash();
      const authed = authSession.isAuthenticated;
      let next = parsed;
      if (!authed && !isPublicPage(parsed.page)) {
        next = { page: 'login', selectedAdvanceId: null };
      } else if (authed && isAuthPage(parsed.page)) {
        next = { page: 'dashboard', selectedAdvanceId: null };
      }
      if (routesEqual(next, routeRef.current)) return;
      applyRoute(next, next.page !== parsed.page ? 'replace' : 'none');
    };

    const initialHash = hashForRoute(initialRoute.page, initialRoute.selectedAdvanceId);
    if (window.location.hash !== initialHash) {
      window.history.replaceState(null, '', initialHash);
    }

    window.addEventListener('hashchange', syncFromLocation);
    window.addEventListener('popstate', syncFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncFromLocation);
      window.removeEventListener('popstate', syncFromLocation);
    };
  }, [
    applyRoute,
    authSession.isAuthenticated,
    initialRoute.page,
    initialRoute.selectedAdvanceId,
  ]);

  const dismissInformer = useCallback((applicationId: string) => {
    setDismissedInformerIds((prev) =>
      prev.includes(applicationId) ? prev : [...prev, applicationId],
    );
  }, []);

  const clearInformerDismissal = useCallback((applicationId: string) => {
    setDismissedInformerIds((prev) => prev.filter((id) => id !== applicationId));
  }, []);

  const captureScreenBaseline = useCallback((): ScreenBaseline => {
    return {
      scenario,
      account: cloneAccount(account),
      documentLayout,
      docSlots: { ...docSlots },
      amountInput,
      months,
      method,
      balancedShare,
      deferralQuarters,
      profileBankView,
      profileBankFeedback,
      advanceStep,
      draftApplicationId,
      selectedBankAccountId,
      earlyRepaymentView,
    };
  }, [
    account,
    advanceStep,
    amountInput,
    balancedShare,
    deferralQuarters,
    documentLayout,
    docSlots,
    draftApplicationId,
    earlyRepaymentView,
    method,
    months,
    profileBankFeedback,
    profileBankView,
    scenario,
    selectedBankAccountId,
  ]);

  const resetCurrentScreen = useCallback(() => {
    const key = screenBaselineKey(page, selectedAdvanceId, advanceStep, earlyRepaymentId);
    const stored = screenBaselineRef.current;
    const baseline = stored?.key === key ? stored.baseline : captureScreenBaseline();
    setScenarioState(baseline.scenario);
    setAccountState(baseline.account);
    setDocumentLayoutState(baseline.documentLayout);
    setDocSlots(baseline.docSlots);
    setAmountInput(baseline.amountInput);
    setMonths(baseline.months);
    setMethod(baseline.method);
    setBalancedShare(baseline.balancedShare);
    setDeferralQuarters(baseline.deferralQuarters);
    setProfileBankView(baseline.profileBankView);
    setProfileBankFeedback(baseline.profileBankFeedback);
    setAdvanceStep(baseline.advanceStep);
    setDraftApplicationId(baseline.draftApplicationId);
    setSelectedBankAccountIdState(baseline.selectedBankAccountId);
    setEarlyRepaymentViewState(baseline.earlyRepaymentView);
    setDocumentsError(null);
    setBankError(null);
    persist(baseline.scenario, baseline.account);
  }, [
    advanceStep,
    captureScreenBaseline,
    earlyRepaymentId,
    page,
    persist,
    selectedAdvanceId,
  ]);

  useEffect(() => {
    const key = screenBaselineKey(page, selectedAdvanceId, advanceStep, earlyRepaymentId);
    if (screenBaselineRef.current?.key !== key) {
      screenBaselineRef.current = { key, baseline: captureScreenBaseline() };
    }
    // Baseline is captured only when the screen key changes, not on every field update.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional
  }, [advanceStep, earlyRepaymentId, page, selectedAdvanceId]);

  const setScenario = useCallback(
    (next: PrototypeScenario, options?: SetScenarioOptions) => {
      const inPlace = options?.inPlace ?? false;
      const nextAccount = accountForScenario(next);
      setScenarioState(next);
      setAccountState(nextAccount);
      setDismissedInformerIds([]);
      setProfileBankFeedback('none');
      persist(next, nextAccount);

      if (inPlace) {
        const def = nextAccount.bankAccounts.find((b) => b.isDefault);
        setSelectedBankAccountIdState(def?.id ?? nextAccount.bankAccounts[0]?.id ?? null);
        setProfileBankView('ready');
        return;
      }

      resetAdvanceWizardLocal(nextAccount);

      setProfileBankView('ready');

      if (next === 'needs-documents') {
        // Figma `166:17299` — flow starts on Dashboard Incomplete Documents Informer;
        // CTA «Продолжить оформление» → AdvanceDocumentsStep (step 2).
        const draft = nextAccount.applications.find((a) => a.status === 'needs_documents');
        setDocumentLayoutState('ie-ru');
        setDocSlots(createEmptyDocSlots());
        setDraftApplicationId(draft?.id ?? null);
        setAdvanceStep(2);
        if (draft) {
          setAmountInput(formatNumber(draft.amount));
          setMonths(draft.months);
          setMethod(draft.method);
          setBalancedShare(draft.balancedShare);
          setDeferralQuarters(draft.deferralQuarters);
        }
        applyRoute({ page: 'dashboard', selectedAdvanceId: null }, 'push');
      } else if (next === 'needs-bank') {
        // Figma `166:17447` — flow starts on Dashboard Incomplete Bank Informer;
        // CTA «Продолжить оформление» → AdvanceBankStep (step 3) → `17:3771`.
        const draft = nextAccount.applications.find((a) => a.status === 'needs_bank_details');
        setDocumentLayoutState('ie-ru');
        setDraftApplicationId(draft?.id ?? null);
        setAdvanceStep(3);
        if (draft) {
          setAmountInput(formatNumber(draft.amount));
          setMonths(draft.months);
          setMethod(draft.method);
          setBalancedShare(draft.balancedShare);
          setDeferralQuarters(draft.deferralQuarters);
          if (draft.documentIds.length > 0) {
            setDocSlots({
              ...createEmptyDocSlots(),
              p1_photo: { status: 'uploaded', fileName: 'passport-photo.pdf' },
              p1_reg: { status: 'uploaded', fileName: 'passport-registration.pdf' },
            });
          } else {
            setDocSlots(createEmptyDocSlots());
          }
        } else {
          setDocSlots(createEmptyDocSlots());
        }
        applyRoute({ page: 'dashboard', selectedAdvanceId: null }, 'push');
      } else if (next === 'profile-bank-empty') {
        applyRoute({ page: 'profile', selectedAdvanceId: null }, 'push');
      } else {
        setDocumentLayoutState('ie-ru');
      }
    },
    [applyRoute, persist, resetAdvanceWizardLocal],
  );

  const retryCalculation = useCallback(() => {
    setRetryTick((n) => n + 1);
  }, []);

  const showToast = useCallback((message: string) => {
    if (toastDismissTimer.current !== null) window.clearTimeout(toastDismissTimer.current);
    if (toastExitTimer.current !== null) window.clearTimeout(toastExitTimer.current);

    // Single shared toast: restart the timer instead of stacking notifications.
    setToast({ message, open: true });

    toastDismissTimer.current = window.setTimeout(() => {
      setToast((current) => (current ? { ...current, open: false } : null));
      toastDismissTimer.current = null;
      toastExitTimer.current = window.setTimeout(() => {
        setToast(null);
        toastExitTimer.current = null;
      }, TOAST_EXIT_MS);
    }, TOAST_VISIBLE_MS);
  }, []);

  const showOutOfScopeToast = useCallback(() => {
    showToast(OUT_OF_SCOPE_TOAST);
  }, [showToast]);

  const setDocumentLayout = useCallback((layout: DocumentLayoutId) => {
    setDocumentLayoutState(layout);
    setDocSlots(createEmptyDocSlots());
    setDocumentsError(null);
  }, []);

  const hydrateFromApplication = useCallback((app: AdvanceApplication) => {
    setDraftApplicationId(app.id);
    setAmountInput(formatNumber(app.amount));
    setMonths(app.months);
    setMethod(app.method);
    setBalancedShare(app.balancedShare);
    setDeferralQuarters(app.deferralQuarters);
    if (app.bankAccountId) setSelectedBankAccountIdState(app.bankAccountId);
    if (app.documentIds.length > 0) {
      setDocSlots({
        ...createEmptyDocSlots(),
        p1_photo: { status: 'uploaded', fileName: 'passport-photo.pdf' },
        p1_reg: { status: 'uploaded', fileName: 'passport-registration.pdf' },
      });
    } else {
      setDocSlots(createEmptyDocSlots());
    }
  }, []);

  const startOrResumeAdvance = useCallback(() => {
    const incomplete = incompleteApplication(account);
    if (incomplete) {
      hydrateFromApplication(incomplete);
      // needs_documents только у первой заявки; последующая сразу на реквизитах.
      setAdvanceStep(incomplete.status === 'needs_bank_details' ? 3 : 2);
      setDocumentsError(null);
      setBankError(null);
      applyRoute({ page: 'new-advance', selectedAdvanceId: null }, 'push');
      return;
    }
    setAdvanceStep(1);
    setDraftApplicationId(null);
    setDocumentLayoutState('ie-ru');
    setDocSlots(createEmptyDocSlots());
    setDocumentsError(null);
    setBankError(null);
    const def = account.bankAccounts.find((b) => b.isDefault);
    setSelectedBankAccountIdState(def?.id ?? account.bankAccounts[0]?.id ?? null);
    applyRoute({ page: 'new-advance', selectedAdvanceId: null }, 'push');
  }, [account, applyRoute, hydrateFromApplication]);

  const leaveAdvanceFlow = useCallback(() => {
    applyRoute({ page: 'dashboard', selectedAdvanceId: null }, 'push');
  }, [applyRoute]);

  const isSubsequentAdvance = isSubsequentAdvanceFlow(account);

  const continueFromConditions = useCallback(() => {
    if (calculationStatus !== 'ready') return;
    if (!summary.canContinue || summary.amount == null) return;
    const amount = summary.amount;
    const createdAt = formatRuToday();
    const nextId = draftApplicationId ?? `app-${Date.now()}`;
    const subsequent = isSubsequentAdvanceFlow(account);
    const primaryBank =
      account.bankAccounts.find((b) => b.isDefault) ?? account.bankAccounts[0] ?? null;
    const selectedOrPrimary = selectedBankAccountId ?? primaryBank?.id ?? null;
    const existingDocIds = subsequent
      ? account.documents.filter((d) => d.kind === 'passport').map((d) => d.id)
      : [];

    if (subsequent && selectedOrPrimary) {
      setSelectedBankAccountIdState(selectedOrPrimary);
    }

    const nextApp: AdvanceApplication = {
      id: nextId,
      createdAt,
      amount,
      months,
      method,
      balancedShare,
      deferralQuarters,
      status: subsequent ? 'needs_bank_details' : 'needs_documents',
      bankAccountId: subsequent ? selectedOrPrimary : null,
      documentIds: existingDocIds,
    };
    setDraftApplicationId(nextId);
    updateAccount((prev) => {
      const rest = prev.applications.filter((a) => a.id !== nextId);
      return { ...prev, applications: [nextApp, ...rest] };
    });
    setDocumentsError(null);
    setBankError(null);
    setAdvanceStep(subsequent ? 3 : 2);
  }, [
    account,
    balancedShare,
    calculationStatus,
    deferralQuarters,
    draftApplicationId,
    method,
    months,
    selectedBankAccountId,
    summary.amount,
    summary.canContinue,
    updateAccount,
  ]);

  const simulateDocumentUpload = useCallback(async (slot: DocSlotId, file: File | null) => {
    setDocumentsError(null);
    if (!file) {
      setDocSlots((prev) => ({
        ...prev,
        [slot]: { status: 'error', errorMessage: 'Выберите файл для загрузки' },
      }));
      return;
    }
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    if (!ACCEPTED_DOC_EXT.has(ext)) {
      setDocSlots((prev) => ({
        ...prev,
        [slot]: {
          status: 'error',
          fileName: file.name,
          fileSize: file.size,
          statusLabel: FORMAT_ERROR_STATUS,
          errorMessage: FORMAT_ERROR_DETAIL,
        },
      }));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setDocSlots((prev) => ({
        ...prev,
        [slot]: {
          status: 'error',
          fileName: file.name,
          fileSize: file.size,
          statusLabel: FORMAT_ERROR_STATUS,
          errorMessage: SIZE_ERROR_DETAIL,
        },
      }));
      return;
    }

    if (uploadTimers.current[slot] != null) {
      window.clearTimeout(uploadTimers.current[slot]);
    }
    setDocSlots((prev) => ({
      ...prev,
      [slot]: {
        status: 'uploading',
        fileName: file.name,
        fileSize: file.size,
        progressPercent: 18,
      },
    }));

    await new Promise<void>((resolve) => {
      const started = Date.now();
      const tick = () => {
        const elapsed = Date.now() - started;
        if (elapsed >= 900) {
          setDocSlots((prev) => ({
            ...prev,
            [slot]: {
              status: 'uploaded',
              fileName: file.name,
              fileSize: file.size,
            },
          }));
          uploadTimers.current[slot] = undefined;
          resolve();
          return;
        }
        const progress = Math.min(92, Math.round((elapsed / 900) * 100));
        setDocSlots((prev) => ({
          ...prev,
          [slot]: {
            status: 'uploading',
            fileName: file.name,
            fileSize: file.size,
            progressPercent: progress,
          },
        }));
        uploadTimers.current[slot] = window.setTimeout(tick, 80);
      };
      uploadTimers.current[slot] = window.setTimeout(tick, 80);
    });
  }, []);

  const clearDocumentSlot = useCallback((slot: DocSlotId) => {
    if (uploadTimers.current[slot] != null) {
      window.clearTimeout(uploadTimers.current[slot]);
      uploadTimers.current[slot] = undefined;
    }
    setDocSlots((prev) => ({ ...prev, [slot]: { status: 'empty' } }));
  }, []);

  const continueFromDocuments = useCallback(() => {
    const required = slotsForLayout(documentLayout);
    const missing = required.some((id) => docSlots[id]?.status !== 'uploaded');
    if (missing) {
      setDocumentsError('Загрузите все необходимые документы');
      return;
    }
    const createdAt = formatRuToday();
    const newDocs: UploadedDocument[] = required.map((id, index) => ({
      id: `doc-${id}-${Date.now() + index}`,
      name: docSlots[id].fileName ?? `${id}.pdf`,
      kind: 'passport',
      uploadedAt: createdAt,
      status: 'uploaded' as const,
    }));

    updateAccount((prev) => {
      const draftId = draftApplicationId;
      const current = prev.applications.find((a) => a.id === draftId);
      if (!current) return prev;
      const nextApp: AdvanceApplication = {
        ...current,
        status: 'needs_bank_details',
        documentIds: newDocs.map((d) => d.id),
      };
      return {
        ...prev,
        documents: [
          ...prev.documents.filter((d) => !nextApp.documentIds.includes(d.id)),
          ...newDocs,
        ],
        applications: [nextApp, ...prev.applications.filter((a) => a.id !== nextApp.id)],
      };
    });
    setDocumentsError(null);
    setAdvanceStep(3);
  }, [docSlots, documentLayout, draftApplicationId, updateAccount]);

  const setSelectedBankAccountId = useCallback((id: string) => {
    setBankError(null);
    setSelectedBankAccountIdState(id);
  }, []);

  const setPrimaryBankAccount = useCallback(
    (id: string) => {
      // Демо: счёт …9999 → ошибка смены основного (Figma `120:14699`).
      const target = account.bankAccounts.find((b) => b.id === id);
      if (target?.accountNumber.endsWith(DEMO_BANK_PRIMARY_FAIL_ACCOUNT_SUFFIX)) {
        setProfileBankFeedback('primary-error');
        return;
      }
      // Только флаг isDefault + выбор для новых авансов.
      // applications[].bankAccountId у уже оформленных заявок не трогаем.
      updateAccount((prev) => ({
        ...prev,
        bankAccounts: prev.bankAccounts.map((b) => ({ ...b, isDefault: b.id === id })),
      }));
      setSelectedBankAccountIdState(id);
      if (page === 'profile') {
        setProfileBankFeedback('primary-changed');
      } else {
        setProfileBankFeedback('none');
        showToast('Основные реквизиты обновлены');
      }
    },
    [account.bankAccounts, page, showToast, updateAccount],
  );

  const addBankAccount = useCallback(
    (input: Omit<BankAccount, 'id' | 'isDefault'>, editId?: string | null) => {
      // Демо Save Error: счёт …0000 (Figma `120:14276` — ошибка внутри модалки).
      if (input.accountNumber.endsWith(DEMO_BANK_SAVE_FAIL_ACCOUNT_SUFFIX)) {
        throw new Error('DEMO_BANK_SAVE_ERROR');
      }
      updateAccount((prev) => {
        if (editId) {
          return {
            ...prev,
            bankAccounts: prev.bankAccounts.map((b) =>
              b.id === editId ? { ...b, ...input } : b,
            ),
          };
        }
        const id = `bank-${Date.now()}`;
        const next: BankAccount = { id, ...input, isDefault: prev.bankAccounts.length === 0 };
        setSelectedBankAccountIdState(id);
        return { ...prev, bankAccounts: [...prev.bankAccounts, next] };
      });
      if (page === 'profile') {
        setProfileBankFeedback(editId ? 'edit-success' : 'add-success');
      } else {
        setProfileBankFeedback('none');
        showToast(editId ? 'Реквизиты успешно обновлены' : 'Реквизиты успешно добавлены');
      }
    },
    [page, showToast, updateAccount],
  );

  const confirmBankRequisites = useCallback(() => {
    if (!selectedBankAccountId) {
      setBankError('Выберите счёт для перечисления аванса');
      return;
    }
    const selected = account.bankAccounts.find((b) => b.id === selectedBankAccountId);
    // Демо Submit Error: счёт …1111 → ошибка отправки заявки.
    if (selected?.accountNumber.endsWith(DEMO_SUBMIT_FAIL_ACCOUNT_SUFFIX)) {
      setBankError(null);
      setAdvanceStep('submission-error');
      return;
    }
    updateAccount((prev) => {
      const draftId = draftApplicationId;
      const current = prev.applications.find((a) => a.id === draftId);
      if (!current) return prev;
      const nextApp: AdvanceApplication = {
        ...current,
        status: 'under_review',
        bankAccountId: selectedBankAccountId,
      };
      return {
        ...prev,
        applications: [nextApp, ...prev.applications.filter((a) => a.id !== nextApp.id)],
      };
    });
    setBankError(null);
    setAdvanceStep('confirmation');
  }, [account.bankAccounts, draftApplicationId, selectedBankAccountId, updateAccount]);

  const finishAdvanceConfirmation = useCallback(() => {
    setAdvanceStep(1);
    applyRoute({ page: 'dashboard', selectedAdvanceId: null }, 'push');
  }, [applyRoute]);

  const retryAdvanceSubmission = useCallback(() => {
    // Повтор после ошибки отправки — успешное завершение (демо).
    updateAccount((prev) => {
      const draftId = draftApplicationId;
      const current = prev.applications.find((a) => a.id === draftId);
      if (!current || !selectedBankAccountId) return prev;
      const nextApp: AdvanceApplication = {
        ...current,
        status: 'under_review',
        bankAccountId: selectedBankAccountId,
      };
      return {
        ...prev,
        applications: [nextApp, ...prev.applications.filter((a) => a.id !== nextApp.id)],
      };
    });
    setAdvanceStep('confirmation');
  }, [draftApplicationId, selectedBankAccountId, updateAccount]);

  const login = useCallback(
    (email: string, password: string): AuthActionResult => {
      const key = authEmailKey(email);
      const stored = authSession.passwords[key];
      if (!stored || stored !== password) {
        return {
          ok: false,
          error: 'Неверный email или пароль. Попробуйте ещё раз',
          field: 'form',
        };
      }

      const nextAccount = isDemoClientEmail(email)
        ? accountForScenario(scenario === 'empty' || scenario === 'exhausted' ? scenario : 'default')
        : createRegisteredClientAccount(email);
      setAccountState(nextAccount);
      persist(scenario === 'empty' || scenario === 'exhausted' ? scenario : 'default', nextAccount);
      if (!(scenario === 'empty' || scenario === 'exhausted') && isDemoClientEmail(email)) {
        setScenarioState('default');
      }
      resetAdvanceWizardLocal(nextAccount);
      persistAuth({
        ...authSession,
        isAuthenticated: true,
        email: key,
        recoveryEmail: null,
      });
      applyRoute({ page: 'dashboard', selectedAdvanceId: null }, 'push');
      return { ok: true };
    },
    [applyRoute, authSession, persist, persistAuth, resetAdvanceWizardLocal, scenario],
  );

  const register = useCallback(
    (email: string, password: string): AuthActionResult => {
      const key = authEmailKey(email);
      if (authSession.passwords[key]) {
        return {
          ok: false,
          error: 'Аккаунт с таким email уже существует. Войдите в личный кабинет',
          field: 'email',
        };
      }
      const nextAccount = createRegisteredClientAccount(email);
      setScenarioState('empty');
      setAccountState(nextAccount);
      persist('empty', nextAccount);
      resetAdvanceWizardLocal(nextAccount);
      persistAuth({
        ...authSession,
        isAuthenticated: true,
        email: key,
        passwords: { ...authSession.passwords, [key]: password },
        recoveryEmail: null,
      });
      applyRoute({ page: 'dashboard', selectedAdvanceId: null }, 'push');
      return { ok: true };
    },
    [applyRoute, authSession, persist, persistAuth, resetAdvanceWizardLocal],
  );

  const setNewPassword = useCallback(
    (email: string, password: string): AuthActionResult => {
      const key = authEmailKey(email);
      persistAuth({
        ...authSession,
        passwords: { ...authSession.passwords, [key]: password },
        recoveryEmail: null,
        isAuthenticated: false,
        email: null,
      });
      applyRoute({ page: 'login', selectedAdvanceId: null }, 'push');
      return { ok: true };
    },
    [applyRoute, authSession, persistAuth],
  );

  const startPasswordRecovery = useCallback(
    (email?: string) => {
      const fallback = authSession.email ?? Object.keys(authSession.passwords)[0] ?? '';
      const recovery = (email && email.trim()) || fallback;
      persistAuth({
        ...authSession,
        recoveryEmail: recovery || null,
        isAuthenticated: false,
      });
      applyRoute({ page: 'set-password', selectedAdvanceId: null }, 'push');
    },
    [applyRoute, authSession, persistAuth],
  );

  const logout = useCallback(() => {
    persistAuth({
      ...authSession,
      isAuthenticated: false,
      email: null,
      recoveryEmail: null,
    });
    applyRoute({ page: 'login', selectedAdvanceId: null }, 'push');
  }, [applyRoute, authSession, persistAuth]);

  const value: PrototypeContextValue = {
    page,
    setPage,
    selectedAdvanceId,
    openAdvance,
    closeAdvance,
    scenario,
    setScenario,
    account,
    updateAccount,
    setAccount,
    resetDemoState,
    resetCurrentScreen,
    isAuthenticated: authSession.isAuthenticated,
    recoveryEmail: authSession.recoveryEmail,
    login,
    register,
    setNewPassword,
    startPasswordRecovery,
    logout,
    amountInput,
    setAmountInput,
    months,
    setMonths,
    method,
    setMethod,
    balancedShare,
    setBalancedShare,
    deferralQuarters,
    setDeferralQuarters,
    summary,
    calculationStatus,
    dialog,
    openDialog: setDialog,
    closeDialog: () => setDialog({ type: 'none' }),
    retryCalculation,
    toast,
    showToast,
    showOutOfScopeToast,
    dismissedInformerIds,
    dismissInformer,
    clearInformerDismissal,
    advanceStep,
    isSubsequentAdvance,
    draftApplicationId,
    documentLayout,
    setDocumentLayout,
    docSlots,
    documentsError,
    selectedBankAccountId,
    bankError,
    profileBankView,
    setProfileBankView,
    profileBankFeedback,
    setProfileBankFeedback,
    profileTab,
    setProfileTab,
    earlyRepaymentId,
    earlyRepaymentView,
    openEarlyRepayment,
    closeEarlyRepayment,
    setEarlyRepaymentView,
    confirmEarlyFullRepayment,
    startOrResumeAdvance,
    leaveAdvanceFlow,
    continueFromConditions,
    continueFromDocuments,
    simulateDocumentUpload,
    clearDocumentSlot,
    setSelectedBankAccountId,
    setPrimaryBankAccount,
    addBankAccount,
    confirmBankRequisites,
    finishAdvanceConfirmation,
    retryAdvanceSubmission,
  };

  return <PrototypeContext.Provider value={value}>{children}</PrototypeContext.Provider>;
}

export function usePrototype() {
  const ctx = useContext(PrototypeContext);
  if (!ctx) throw new Error('usePrototype must be used within PrototypeProvider');
  return ctx;
}
