import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  accountForScenario,
  type AccountSnapshot,
  type PrototypeScenario,
} from '@/data/mockData';
import {
  DEFAULT_AMOUNT,
  DEFAULT_BALANCED_SHARE,
  DEFAULT_MONTHS,
  calculateSummary,
  type CalculatorSummary,
  type RepaymentMethod,
} from '@/lib/financialCalculations';
import { formatNumber, parseLooseNumber } from '@/lib/format';

export type NavVariant = 'vertical' | 'horizontal';
export type AppPage = 'dashboard' | 'new-advance' | 'advances' | 'archive' | 'help';

const NAV_STORAGE_KEY = 'kofi-credo-nav-variant';
const OUT_OF_SCOPE_TOAST = 'Не является частью прототипа';
const TOAST_VISIBLE_MS = 3500;
const TOAST_EXIT_MS = 200;

export type ToastState = { message: string; open: boolean };

function readNavVariant(): NavVariant {
  try {
    const stored = localStorage.getItem(NAV_STORAGE_KEY);
    if (stored === 'vertical' || stored === 'horizontal') return stored;
  } catch {
    /* ignore */
  }
  return 'vertical';
}

type DialogState = { type: 'none' } | { type: 'review' };

type PrototypeContextValue = {
  navVariant: NavVariant;
  setNavVariant: (variant: NavVariant) => void;
  page: AppPage;
  setPage: (page: AppPage) => void;
  scenario: PrototypeScenario;
  setScenario: (scenario: PrototypeScenario) => void;
  account: AccountSnapshot;
  amountInput: string;
  setAmountInput: (value: string) => void;
  months: number;
  setMonths: (value: number) => void;
  method: RepaymentMethod;
  setMethod: (value: RepaymentMethod) => void;
  balancedShare: number;
  setBalancedShare: (value: number) => void;
  summary: CalculatorSummary;
  dialog: DialogState;
  openDialog: (dialog: DialogState) => void;
  closeDialog: () => void;
  retryCalculation: () => void;
  toast: ToastState | null;
  showOutOfScopeToast: () => void;
};

const PrototypeContext = createContext<PrototypeContextValue | null>(null);

export function PrototypeProvider({ children }: { children: ReactNode }) {
  const [navVariant, setNavVariantState] = useState<NavVariant>(readNavVariant);
  const [page, setPage] = useState<AppPage>('dashboard');
  const [scenario, setScenarioState] = useState<PrototypeScenario>('default');
  const [amountInput, setAmountInput] = useState(() => formatNumber(DEFAULT_AMOUNT));
  const [months, setMonths] = useState(DEFAULT_MONTHS);
  const [method, setMethod] = useState<RepaymentMethod>('balanced');
  const [balancedShare, setBalancedShare] = useState(DEFAULT_BALANCED_SHARE);
  const [dialog, setDialog] = useState<DialogState>({ type: 'none' });
  const [retryTick, setRetryTick] = useState(0);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastDismissTimer = useRef<number | null>(null);
  const toastExitTimer = useRef<number | null>(null);

  const account = useMemo(() => accountForScenario(scenario), [scenario]);
  const parsedAmount = parseLooseNumber(amountInput);
  const summary = useMemo(
    () =>
      calculateSummary({
        amount: parsedAmount,
        months,
        method,
        balancedShare,
        availableLimit: account.availableLimit,
      }),
    [parsedAmount, months, method, balancedShare, account.availableLimit, retryTick],
  );

  const setNavVariant = useCallback((variant: NavVariant) => {
    setNavVariantState(variant);
    try {
      localStorage.setItem(NAV_STORAGE_KEY, variant);
    } catch {
      /* ignore */
    }
  }, []);

  const setScenario = useCallback((next: PrototypeScenario) => {
    setScenarioState(next);
    if (next === 'invalid-amount') {
      setAmountInput(formatNumber(600_000));
      setPage('new-advance');
    }
    if (next === 'calculator-loading' || next === 'calculation-failure') {
      setPage('new-advance');
    }
  }, []);

  const retryCalculation = useCallback(() => {
    setRetryTick((n) => n + 1);
    if (scenario === 'calculation-failure') setScenarioState('default');
  }, [scenario]);

  const showOutOfScopeToast = useCallback(() => {
    if (toastDismissTimer.current !== null) window.clearTimeout(toastDismissTimer.current);
    if (toastExitTimer.current !== null) window.clearTimeout(toastExitTimer.current);

    // Single shared toast: restart the timer instead of stacking notifications.
    setToast({ message: OUT_OF_SCOPE_TOAST, open: true });

    toastDismissTimer.current = window.setTimeout(() => {
      setToast((current) => (current ? { ...current, open: false } : null));
      toastDismissTimer.current = null;
      toastExitTimer.current = window.setTimeout(() => {
        setToast(null);
        toastExitTimer.current = null;
      }, TOAST_EXIT_MS);
    }, TOAST_VISIBLE_MS);
  }, []);

  const value: PrototypeContextValue = {
    navVariant,
    setNavVariant,
    page,
    setPage,
    scenario,
    setScenario,
    account,
    amountInput,
    setAmountInput,
    months,
    setMonths,
    method,
    setMethod,
    balancedShare,
    setBalancedShare,
    summary,
    dialog,
    openDialog: setDialog,
    closeDialog: () => setDialog({ type: 'none' }),
    retryCalculation,
    toast,
    showOutOfScopeToast,
  };

  return <PrototypeContext.Provider value={value}>{children}</PrototypeContext.Provider>;
}

export function usePrototype() {
  const ctx = useContext(PrototypeContext);
  if (!ctx) throw new Error('usePrototype must be used within PrototypeProvider');
  return ctx;
}
