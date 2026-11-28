export type AdvanceStatus = 'active' | 'archived';

export type Advance = {
  id: string;
  agreement: string;
  date: string;
  status: AdvanceStatus;
  originalAmount: number;
  outstanding: number;
  dailyRatePercent: number;
  userRevenueShare: number;
};

export type AccountSnapshot = {
  availableLimit: number;
  totalLimit: number;
  usedLimit: number;
  outstanding: number;
  principal: number;
  accruedCommission: number;
  advances: Advance[];
  archived: Advance[];
};

export const USER = {
  name: 'Артём Ковалёв',
  initials: 'АК',
  role: 'Правообладатель',
};

export const DEFAULT_ACCOUNT: AccountSnapshot = {
  availableLimit: 538_875,
  totalLimit: 1_563_300,
  usedLimit: 1_024_425,
  outstanding: 1_024_425,
  principal: 1_024_425,
  accruedCommission: 0,
  advances: [
    {
      id: '1',
      agreement: 'ZV-2026-56072',
      date: '20.10.2026',
      status: 'active',
      originalAmount: 754_425,
      outstanding: 754_425,
      dailyRatePercent: 0.07,
      userRevenueShare: 25,
    },
    {
      id: '2',
      agreement: 'ZV-2026-73723',
      date: '12.10.2026',
      status: 'active',
      originalAmount: 270_000,
      outstanding: 270_000,
      dailyRatePercent: 0.07,
      userRevenueShare: 0,
    },
    {
      id: '3',
      agreement: 'ZV-2026-11728',
      date: '08.10.2026',
      status: 'active',
      originalAmount: 350_000,
      outstanding: 270_000,
      dailyRatePercent: 0.07,
      userRevenueShare: 0,
    },
  ],
  archived: [
    {
      id: 'a1',
      agreement: 'ZV-2025-44110',
      date: '03.02.2025',
      status: 'archived',
      originalAmount: 180_000,
      outstanding: 0,
      dailyRatePercent: 0.07,
      userRevenueShare: 40,
    },
  ],
};

export const EMPTY_ACCOUNT: AccountSnapshot = {
  availableLimit: 1_563_300,
  totalLimit: 1_563_300,
  usedLimit: 0,
  outstanding: 0,
  principal: 0,
  accruedCommission: 0,
  advances: [],
  archived: DEFAULT_ACCOUNT.archived,
};

export const EXHAUSTED_ACCOUNT: AccountSnapshot = {
  availableLimit: 0,
  totalLimit: 1_563_300,
  usedLimit: 1_563_300,
  outstanding: 1_563_300,
  principal: 1_563_300,
  accruedCommission: 0,
  advances: DEFAULT_ACCOUNT.advances,
  archived: DEFAULT_ACCOUNT.archived,
};

export type PrototypeScenario =
  | 'default'
  | 'empty'
  | 'exhausted'
  | 'invalid-amount'
  | 'calculator-loading'
  | 'calculation-failure';

export const SCENARIO_LABELS: Record<PrototypeScenario, string> = {
  default: 'Три активных аванса',
  empty: 'Нет активных авансов',
  exhausted: 'Лимит исчерпан',
  'invalid-amount': 'Некорректная сумма',
  'calculator-loading': 'Загрузка расчёта',
  'calculation-failure': 'Ошибка расчёта',
};

export function accountForScenario(scenario: PrototypeScenario): AccountSnapshot {
  if (scenario === 'empty') return EMPTY_ACCOUNT;
  if (scenario === 'exhausted') return EXHAUSTED_ACCOUNT;
  return DEFAULT_ACCOUNT;
}
