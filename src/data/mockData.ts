import { DAILY_RATE_PERCENT } from '@/lib/financialCalculations';

/** Статус выданного аванса в таблице / архиве / карточке (Figma §07). */
export type AdvanceStatus = 'active' | 'overdue' | 'archived' | 'repaid';

/**
 * Статусы заявки на аванс (макет).
 * Отдельно от AdvanceStatus — заявка ещё не соглашение.
 */
export type ApplicationStatus =
  | 'under_review'
  | 'approved'
  | 'rejected'
  | 'needs_documents'
  | 'needs_bank_details'
  /** Figma `12:11094` — «Ожидает подписания». */
  | 'awaiting_signature';

export type AdvanceTransactionType = 'issue' | 'repayment';

export type AdvanceTransaction = {
  id: string;
  date: string;
  type: AdvanceTransactionType;
  amount: number;
  principal: number;
  /** `null` — процентов нет (выдача). */
  interest: number | null;
};

export type Advance = {
  id: string;
  agreement: string;
  date: string;
  status: AdvanceStatus;
  originalAmount: number;
  outstanding: number;
  dailyRatePercent: number;
  userRevenueShare: number;
  periodQuarters: number;
  deferralQuarters: number;
  firstPaymentDate: string;
  expectedRepaymentDate: string;
  transactions: AdvanceTransaction[];
};

export type UserProfile = {
  name: string;
  initials: string;
  role: string;
};

export type ClientProfile = {
  legalName: string;
  inn: string;
  kpp: string;
  legalAddress: string;
  fullName: string;
  email: string;
  phone: string;
  managerName: string;
  managerPhone: string;
  managerHours: string;
};

export type BankAccount = {
  id: string;
  bankName: string;
  bik: string;
  accountNumber: string;
  correspondentAccount: string;
  isDefault: boolean;
};

export type DocumentStatus = 'uploaded' | 'verified' | 'rejected' | 'missing';

/** Figma §10 Profile / Personal Data document overview states. */
export type ProfileDocumentsStateId =
  | 'missing'
  | 'under-review'
  | 'partially-rejected'
  | 'verified';

export type UploadedDocument = {
  id: string;
  name: string;
  kind: 'passport' | 'inn' | 'charter' | 'statement' | 'other';
  uploadedAt: string;
  status: DocumentStatus;
  /** Profile §10 person grouping (absent on legacy KYC rows). */
  personId?: string;
  personName?: string;
  personRole?: string;
  personSharePercent?: number;
  slotTitle?: string;
  fileName?: string;
  fileSizeLabel?: string;
  errorMessage?: string;
  rejectionHint?: string;
};

export type AdvanceApplication = {
  id: string;
  createdAt: string;
  amount: number;
  months: number;
  /** Совпадает с RepaymentMethod калькулятора. */
  method: 'balanced' | 'fast';
  balancedShare: number;
  deferralQuarters: number;
  status: ApplicationStatus;
  bankAccountId: string | null;
  documentIds: string[];
  /** Номер договора в архиве (отклонённые заявки, Figma `35:19264`). */
  agreement?: string;
};

export type AccountSnapshot = {
  /** Предварительный (одобренный) лимит. */
  preliminaryLimit: number;
  /** То же, что preliminaryLimit — для существующих экранов. */
  totalLimit: number;
  availableLimit: number;
  usedLimit: number;
  outstanding: number;
  principal: number;
  accruedCommission: number;
  user: UserProfile;
  client: ClientProfile;
  bankAccounts: BankAccount[];
  documents: UploadedDocument[];
  applications: AdvanceApplication[];
  advances: Advance[];
  archived: Advance[];
};

export const TOTAL_LIMIT = 8_100_000;

/**
 * Демо Default (Figma `12:11094`): available 5 670 000 = total − outstanding.
 * outstanding = 2 430 000 (выдача без погашения тела в демо-сиде).
 */
const ISSUE_AMOUNT = 2_430_000;

export const USER: UserProfile = {
  name: 'Константинопольский Кирилл Константинович',
  initials: 'КК',
  role: 'Правообладатель',
};

export const DEMO_CLIENT: ClientProfile = {
  legalName: 'ООО «Звук и Свет»',
  inn: '7707083893',
  kpp: '770701001',
  legalAddress: '125009, г. Москва, ул. Тверская, д. 7',
  fullName: USER.name,
  email: 'k.konstantinopolsky@zvukisvet.ru',
  phone: '+790••••••45',
  managerName: 'Оксана',
  managerPhone: '8 968 737 18 88',
  managerHours: 'пн–пт, 09:00–18:00 МСК',
};

/** Figma Bank Details Default `17:3771`: Т-Банк основные, Сбербанк второй. */
export const DEMO_BANK_ACCOUNTS: BankAccount[] = [
  {
    id: 'bank-tbank-40702',
    bankName: 'АО «Т-Банк»',
    bik: '044525974',
    accountNumber: '40702810900000004417',
    correspondentAccount: '30101810145250000974',
    isDefault: true,
  },
  {
    id: 'bank-sber-40702',
    bankName: 'ПАО Сбербанк',
    bik: '044525225',
    accountNumber: '40702810900000002890',
    correspondentAccount: '30101810400000000225',
    isDefault: false,
  },
];

/** Profile §10 people — Соколов (ЕИО 40%) + Белова (бенефициар 30%). */
const PROFILE_PERSON_SOKOLOV = {
  personId: 'person-sokolov',
  personName: 'Соколов Илья Андреевич',
  personRole: 'ЕИО',
  personSharePercent: 40,
} as const;

const PROFILE_PERSON_BELOVA = {
  personId: 'person-belova',
  personName: 'Белова Анна Сергеевна',
  personRole: 'Бенефициарный владелец',
  personSharePercent: 30,
} as const;

const PROFILE_SLOT_IDS = {
  sokolovPhoto: 'prof-sokolov-photo',
  sokolovReg: 'prof-sokolov-reg',
  belovaPhoto: 'prof-belova-photo',
  belovaReg: 'prof-belova-reg',
} as const;

function profileSlot(
  id: string,
  person: typeof PROFILE_PERSON_SOKOLOV | typeof PROFILE_PERSON_BELOVA,
  slotTitle: string,
  status: DocumentStatus,
  extras?: Partial<
    Pick<
      UploadedDocument,
      'fileName' | 'fileSizeLabel' | 'errorMessage' | 'rejectionHint' | 'uploadedAt' | 'name'
    >
  >,
): UploadedDocument {
  return {
    id,
    name: extras?.name ?? extras?.fileName ?? `Паспорт РФ · ${slotTitle}`,
    kind: 'passport',
    uploadedAt: extras?.uploadedAt ?? '12.09.2026',
    status,
    ...person,
    slotTitle,
    fileName: extras?.fileName,
    fileSizeLabel: extras?.fileSizeLabel,
    errorMessage: extras?.errorMessage,
    rejectionHint: extras?.rejectionHint,
  };
}

/** Figma `60:7432` — Missing Documents. */
export const PROFILE_DOCUMENTS_MISSING: UploadedDocument[] = [
  profileSlot(PROFILE_SLOT_IDS.sokolovPhoto, PROFILE_PERSON_SOKOLOV, 'Разворот с фотографией', 'missing'),
  profileSlot(PROFILE_SLOT_IDS.sokolovReg, PROFILE_PERSON_SOKOLOV, 'Разворот с регистрацией', 'missing'),
  profileSlot(PROFILE_SLOT_IDS.belovaPhoto, PROFILE_PERSON_BELOVA, 'Разворот с фотографией', 'missing'),
  profileSlot(PROFILE_SLOT_IDS.belovaReg, PROFILE_PERSON_BELOVA, 'Разворот с регистрацией', 'missing'),
];

/** Figma `60:7906` — Documents Under Review. */
export const PROFILE_DOCUMENTS_UNDER_REVIEW: UploadedDocument[] = [
  profileSlot(PROFILE_SLOT_IDS.sokolovPhoto, PROFILE_PERSON_SOKOLOV, 'Разворот с фотографией', 'uploaded', {
    fileName: 'passport_photo.pdf',
    fileSizeLabel: '2,4 МБ',
  }),
  profileSlot(PROFILE_SLOT_IDS.sokolovReg, PROFILE_PERSON_SOKOLOV, 'Разворот с регистрацией', 'uploaded', {
    fileName: 'passport_registration.jpg',
    fileSizeLabel: '1,8 МБ',
  }),
  profileSlot(PROFILE_SLOT_IDS.belovaPhoto, PROFILE_PERSON_BELOVA, 'Разворот с фотографией', 'uploaded', {
    fileName: 'passport_photo.pdf',
    fileSizeLabel: '2,1 МБ',
  }),
  profileSlot(PROFILE_SLOT_IDS.belovaReg, PROFILE_PERSON_BELOVA, 'Разворот с регистрацией', 'uploaded', {
    fileName: 'passport_registration.jpg',
    fileSizeLabel: '1,6 МБ',
  }),
];

/** Figma `60:8588` — Partially Rejected Documents. */
export const PROFILE_DOCUMENTS_PARTIALLY_REJECTED: UploadedDocument[] = [
  profileSlot(PROFILE_SLOT_IDS.sokolovPhoto, PROFILE_PERSON_SOKOLOV, 'Разворот с фотографией', 'verified', {
    fileName: 'passport_photo.pdf',
    fileSizeLabel: '2,4 МБ',
  }),
  profileSlot(PROFILE_SLOT_IDS.sokolovReg, PROFILE_PERSON_SOKOLOV, 'Разворот с регистрацией', 'verified', {
    fileName: 'passport_registration.jpg',
    fileSizeLabel: '1,8 МБ',
  }),
  profileSlot(PROFILE_SLOT_IDS.belovaPhoto, PROFILE_PERSON_BELOVA, 'Разворот с фотографией', 'verified', {
    fileName: 'passport_photo.pdf',
    fileSizeLabel: '2,4 МБ',
  }),
  profileSlot(PROFILE_SLOT_IDS.belovaReg, PROFILE_PERSON_BELOVA, 'Разворот с регистрацией', 'rejected', {
    fileName: 'passport_registration.jpg',
    errorMessage: 'Не удалось загрузить файл. Попробуйте ещё раз.',
    rejectionHint:
      'Данные на фотографии не читаются. Загрузите более чёткое изображение документа.',
  }),
];

/** Figma `60:6717` — Verified Documents. */
export const PROFILE_DOCUMENTS_VERIFIED: UploadedDocument[] = [
  profileSlot(PROFILE_SLOT_IDS.sokolovPhoto, PROFILE_PERSON_SOKOLOV, 'Разворот с фотографией', 'verified', {
    fileName: 'passport_photo.pdf',
    fileSizeLabel: '2,4 МБ',
  }),
  profileSlot(PROFILE_SLOT_IDS.sokolovReg, PROFILE_PERSON_SOKOLOV, 'Разворот с регистрацией', 'verified', {
    fileName: 'passport_registration.jpg',
    fileSizeLabel: '1,8 МБ',
  }),
  profileSlot(PROFILE_SLOT_IDS.belovaPhoto, PROFILE_PERSON_BELOVA, 'Разворот с фотографией', 'verified', {
    fileName: 'passport_photo.pdf',
    fileSizeLabel: '2,1 МБ',
  }),
  profileSlot(PROFILE_SLOT_IDS.belovaReg, PROFILE_PERSON_BELOVA, 'Разворот с регистрацией', 'verified', {
    fileName: 'passport_registration.jpg',
    fileSizeLabel: '1,6 МБ',
  }),
];

export const PROFILE_DOCUMENTS_BY_STATE: Record<ProfileDocumentsStateId, UploadedDocument[]> = {
  missing: PROFILE_DOCUMENTS_MISSING,
  'under-review': PROFILE_DOCUMENTS_UNDER_REVIEW,
  'partially-rejected': PROFILE_DOCUMENTS_PARTIALLY_REJECTED,
  verified: PROFILE_DOCUMENTS_VERIFIED,
};

export const PROFILE_DOCUMENTS_STATE_LABELS: Record<ProfileDocumentsStateId, string> = {
  missing: 'Нет документов',
  'under-review': 'На проверке',
  'partially-rejected': 'Частичный отказ',
  verified: 'Верифицированы',
};

export function documentsForProfileState(state: ProfileDocumentsStateId): UploadedDocument[] {
  return structuredClone(PROFILE_DOCUMENTS_BY_STATE[state]);
}

/** Legacy KYC rows kept for application.documentIds / advance flow. */
const LEGACY_KYC_DOCUMENTS: UploadedDocument[] = [
  {
    id: 'doc-passport',
    name: 'Паспорт РФ (разворот).pdf',
    kind: 'passport',
    uploadedAt: '12.09.2026',
    status: 'verified',
  },
  {
    id: 'doc-inn',
    name: 'Свидетельство ИНН.pdf',
    kind: 'inn',
    uploadedAt: '12.09.2026',
    status: 'verified',
  },
  {
    id: 'doc-charter',
    name: 'Устав ООО «Звук и Свет».pdf',
    kind: 'charter',
    uploadedAt: '15.09.2026',
    status: 'uploaded',
  },
];

/** Default account docs: Profile Verified (§10) + legacy KYC ids for заявки. */
export const DEMO_DOCUMENTS: UploadedDocument[] = [
  ...PROFILE_DOCUMENTS_VERIFIED,
  ...LEGACY_KYC_DOCUMENTS,
];

export function profileDocumentsOnly(docs: UploadedDocument[]): UploadedDocument[] {
  return docs.filter((d) => Boolean(d.personId));
}

export function inferProfileDocumentsState(
  docs: UploadedDocument[],
): ProfileDocumentsStateId | null {
  const profile = profileDocumentsOnly(docs);
  if (profile.length === 0) return 'missing';
  if (profile.every((d) => d.status === 'missing')) return 'missing';
  if (profile.some((d) => d.status === 'rejected')) return 'partially-rejected';
  if (profile.every((d) => d.status === 'verified')) return 'verified';
  if (profile.every((d) => d.status === 'uploaded' || d.status === 'verified')) {
    return 'under-review';
  }
  return null;
}

export function withProfileDocumentsState(
  account: AccountSnapshot,
  state: ProfileDocumentsStateId,
): AccountSnapshot {
  const nextProfile = structuredClone(PROFILE_DOCUMENTS_BY_STATE[state]);
  const legacy = account.documents.filter((d) => !d.personId);
  return {
    ...account,
    documents: [...nextProfile, ...legacy],
  };
}

/** Демо-заявка «на рассмотрении» — для сценариев / будущих шагов. */
export const DEMO_APPLICATION_UNDER_REVIEW: AdvanceApplication = {
  id: 'app-2026-1001',
  createdAt: '10.11.2026',
  amount: 4_000_000,
  months: 12,
  method: 'balanced',
  balancedShare: 50,
  deferralQuarters: 1,
  status: 'under_review',
  bankAccountId: 'bank-tbank-40702',
  documentIds: ['doc-passport', 'doc-inn'],
};

/** Незавершённая заявка — шаг загрузки документов. Figma `166:17299` — сумма 4 000 000. */
export const DEMO_APPLICATION_NEEDS_DOCUMENTS: AdvanceApplication = {
  id: 'app-2026-1002',
  createdAt: '11.11.2026',
  amount: 4_000_000,
  months: 12,
  method: 'balanced',
  balancedShare: 50,
  deferralQuarters: 0,
  status: 'needs_documents',
  bankAccountId: null,
  documentIds: [],
};

/** Незавершённая заявка — шаг реквизитов. Figma `166:17447` — сумма 4 000 000, доля 50%. */
export const DEMO_APPLICATION_NEEDS_BANK: AdvanceApplication = {
  id: 'app-2026-1003',
  createdAt: '11.11.2026',
  amount: 4_000_000,
  months: 12,
  method: 'balanced',
  balancedShare: 50,
  deferralQuarters: 0,
  status: 'needs_bank_details',
  bankAccountId: null,
  documentIds: ['doc-passport'],
};

export const DEMO_APPLICATION_APPROVED: AdvanceApplication = {
  ...DEMO_APPLICATION_UNDER_REVIEW,
  id: 'app-2026-1004',
  createdAt: '09.11.2026',
  amount: 4_000_000,
  status: 'approved',
};

/** Отклонённая заявка в архиве — Figma Archive / Populated `35:19264`. */
export const DEMO_APPLICATION_REJECTED: AdvanceApplication = {
  ...DEMO_APPLICATION_UNDER_REVIEW,
  id: 'app-2026-84155',
  createdAt: '02.10.2026',
  amount: 1_563_300,
  status: 'rejected',
  bankAccountId: null,
  documentIds: [],
  agreement: 'ZV-2026-84155',
};

export function incompleteApplication(
  account: AccountSnapshot,
): AdvanceApplication | undefined {
  return account.applications.find(
    (app) => app.status === 'needs_documents' || app.status === 'needs_bank_details',
  );
}

/**
 * Последующая заявка (05.3): клиент уже проходил KYC/реквизиты — без степпера и повторной загрузки паспорта.
 * Первая заявка (05.2): нет выданных авансов и нет подтверждённых паспортных документов.
 */
export function isSubsequentAdvanceFlow(account: AccountSnapshot): boolean {
  if (account.advances.length > 0) return true;
  const hasVerifiedPassport = account.documents.some(
    (d) => d.kind === 'passport' && d.status === 'verified',
  );
  return hasVerifiedPassport && account.bankAccounts.length > 0;
}

export function latestApplication(
  account: AccountSnapshot,
): AdvanceApplication | undefined {
  return account.applications[0];
}

export function formatRuToday(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  return `${dd}.${mm}.${now.getFullYear()}`;
}

/**
 * Подписи бейджей — Figma §07 `107:19220` + таблица `12:11094`.
 * `needs_documents` / `needs_bank_details` — внутренние состояния флоу;
 * в таблице показываются как «Одобрена» (`StatusBadge`).
 */
export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  under_review: 'На рассмотрении',
  approved: 'Одобрена',
  rejected: 'Отказ',
  needs_documents: 'Одобрена',
  needs_bank_details: 'Одобрена',
  awaiting_signature: 'Ожидает подписания',
};

/** Статусы заявки, которые есть как бейджи в макетах §07 / ЛК (без внутренних флоу-состояний). */
export const APPLICATION_CARD_STATUSES = [
  'under_review',
  'approved',
  'awaiting_signature',
  'rejected',
] as const satisfies readonly ApplicationStatus[];

export const ADVANCE_STATUS_LABELS: Record<AdvanceStatus, string> = {
  active: 'Действующий',
  overdue: 'Просрочен',
  archived: 'Погашен',
  repaid: 'Погашен',
};

function parseRuDate(date: string): number {
  const [day, month, year] = date.split('.').map(Number);
  return Date.UTC(year, month - 1, day);
}

/** Новые события выше — как в макете «История операций». */
export function sortTransactionsNewestFirst(
  transactions: AdvanceTransaction[],
): AdvanceTransaction[] {
  return [...transactions].sort((a, b) => parseRuDate(b.date) - parseRuDate(a.date));
}

function outstandingFromTransactions(transactions: AdvanceTransaction[]): number {
  return transactions.reduce((balance, tx) => {
    if (tx.type === 'issue') return balance + tx.principal;
    return balance - tx.principal;
  }, 0);
}

const DEMO_ACTIVE_TRANSACTIONS = sortTransactionsNewestFirst([
  {
    id: 'tx-adv-zv-2026-18385-issue',
    date: '24.09.2026',
    type: 'issue',
    amount: ISSUE_AMOUNT,
    principal: ISSUE_AMOUNT,
    interest: null,
  },
]);

const DEMO_ACTIVE_ADVANCE: Advance = {
  id: 'adv-zv-2026-18385',
  agreement: 'ZV-2026-18385',
  date: '24.09.2026',
  status: 'active',
  originalAmount: ISSUE_AMOUNT,
  outstanding: outstandingFromTransactions(DEMO_ACTIVE_TRANSACTIONS),
  dailyRatePercent: DAILY_RATE_PERCENT,
  userRevenueShare: 50,
  periodQuarters: 4,
  deferralQuarters: 1,
  firstPaymentDate: '24.12.2026',
  expectedRepaymentDate: '24.09.2027',
  transactions: DEMO_ACTIVE_TRANSACTIONS,
};

/** Погашенный аванс — строка 1 Archive / Populated `35:19264`. */
const DEMO_ARCHIVED_59745_TX = sortTransactionsNewestFirst([
  {
    id: 'tx-adv-zv-2026-59745-arch-issue',
    date: '26.09.2026',
    type: 'issue',
    amount: 8_100_000,
    principal: 8_100_000,
    interest: null,
  },
  {
    id: 'tx-adv-zv-2026-59745-arch-repay',
    date: '20.10.2026',
    type: 'repayment',
    amount: 8_100_000,
    principal: 8_100_000,
    interest: 0,
  },
]);

const DEMO_ARCHIVED_59745: Advance = {
  id: 'adv-zv-2026-59745-arch',
  agreement: 'ZV-2026-59745',
  date: '26.09.2026',
  status: 'archived',
  originalAmount: 8_100_000,
  outstanding: outstandingFromTransactions(DEMO_ARCHIVED_59745_TX),
  dailyRatePercent: DAILY_RATE_PERCENT,
  userRevenueShare: 50,
  periodQuarters: 4,
  deferralQuarters: 0,
  firstPaymentDate: '20.10.2026',
  expectedRepaymentDate: '20.10.2026',
  transactions: DEMO_ARCHIVED_59745_TX,
};

/** Погашенный аванс — строка 2 Archive / Populated `35:19264`. */
const DEMO_ARCHIVED_22011_TX = sortTransactionsNewestFirst([
  {
    id: 'tx-adv-zv-2026-22011-issue',
    date: '24.09.2026',
    type: 'issue',
    amount: 8_100_000,
    principal: 8_100_000,
    interest: null,
  },
  {
    id: 'tx-adv-zv-2026-22011-repay',
    date: '20.10.2026',
    type: 'repayment',
    amount: 8_100_000,
    principal: 8_100_000,
    interest: 0,
  },
]);

/** Номер как в Figma Archive / Populated (витрина; id не пересекается с active). */
const DEMO_ARCHIVED_22011: Advance = {
  id: 'adv-zv-2026-18385-arch',
  agreement: 'ZV-2026-18385',
  date: '24.09.2026',
  status: 'archived',
  originalAmount: 8_100_000,
  outstanding: outstandingFromTransactions(DEMO_ARCHIVED_22011_TX),
  dailyRatePercent: DAILY_RATE_PERCENT,
  userRevenueShare: 50,
  periodQuarters: 4,
  deferralQuarters: 0,
  firstPaymentDate: '20.10.2026',
  expectedRepaymentDate: '20.10.2026',
  transactions: DEMO_ARCHIVED_22011_TX,
};

/** Архив по умолчанию (Figma `35:19264`): 2 погашенных; rejected — в applications. */
const DEMO_ARCHIVED_DEFAULT: Advance[] = [DEMO_ARCHIVED_59745, DEMO_ARCHIVED_22011];

/** Архив без ZV-2026-59745 — когда этот договор уже в advances (overdue/exhausted). */
const DEMO_ARCHIVED_WITHOUT_59745: Advance[] = [DEMO_ARCHIVED_22011];

/**
 * Лимит исчерпан (Figma `82:11843`): available 0 / total 8 100 000;
 * два действующих аванса. Суммы outstanding = TOTAL_LIMIT, чтобы
 * used/available считались через `snapshotFromAdvances` / `withRecalculatedTotals`
 * (used = Σ outstanding active|overdue). В макете стоят 430 000 + 320 000 —
 * это противоречит правилу; см. DESIGN_QA_REPORT QA-07.
 */
const EXHAUSTED_AMOUNT_59745 = TOTAL_LIMIT - ISSUE_AMOUNT; // 5 670 000
const EXHAUSTED_AMOUNT_18385 = ISSUE_AMOUNT; // 2 430 000

const EXHAUSTED_ADVANCE_59745_TX = sortTransactionsNewestFirst([
  {
    id: 'tx-adv-zv-2026-59745-exhausted-issue',
    date: '26.09.2026',
    type: 'issue',
    amount: EXHAUSTED_AMOUNT_59745,
    principal: EXHAUSTED_AMOUNT_59745,
    interest: null,
  },
]);

const EXHAUSTED_ADVANCE_59745: Advance = {
  id: 'adv-zv-2026-59745-exhausted',
  agreement: 'ZV-2026-59745',
  date: '26.09.2026',
  status: 'active',
  originalAmount: EXHAUSTED_AMOUNT_59745,
  outstanding: outstandingFromTransactions(EXHAUSTED_ADVANCE_59745_TX),
  dailyRatePercent: DAILY_RATE_PERCENT,
  userRevenueShare: 50,
  periodQuarters: 4,
  deferralQuarters: 1,
  firstPaymentDate: '26.12.2026',
  expectedRepaymentDate: '26.09.2027',
  transactions: EXHAUSTED_ADVANCE_59745_TX,
};

const EXHAUSTED_ADVANCE_18385_TX = sortTransactionsNewestFirst([
  {
    id: 'tx-adv-zv-2026-18385-exhausted-issue',
    date: '24.09.2026',
    type: 'issue',
    amount: EXHAUSTED_AMOUNT_18385,
    principal: EXHAUSTED_AMOUNT_18385,
    interest: null,
  },
]);

const EXHAUSTED_ADVANCE_18385: Advance = {
  id: 'adv-zv-2026-18385-exhausted',
  agreement: 'ZV-2026-18385',
  date: '24.09.2026',
  status: 'active',
  originalAmount: EXHAUSTED_AMOUNT_18385,
  outstanding: outstandingFromTransactions(EXHAUSTED_ADVANCE_18385_TX),
  dailyRatePercent: DAILY_RATE_PERCENT,
  userRevenueShare: 50,
  periodQuarters: 4,
  deferralQuarters: 1,
  firstPaymentDate: '24.12.2026',
  expectedRepaymentDate: '24.09.2027',
  transactions: EXHAUSTED_ADVANCE_18385_TX,
};

function snapshotFromAdvances(
  advances: Advance[],
  archived: Advance[],
  preliminaryLimit: number,
  extras?: Partial<
    Pick<AccountSnapshot, 'applications' | 'bankAccounts' | 'documents' | 'user' | 'client'>
  >,
): AccountSnapshot {
  const principal = advances.reduce((sum, a) => sum + a.outstanding, 0);
  return {
    preliminaryLimit,
    totalLimit: preliminaryLimit,
    usedLimit: principal,
    availableLimit: Math.max(0, preliminaryLimit - principal),
    // К погашению = тело; уплаченные проценты живут только в истории операций.
    outstanding: principal,
    principal,
    accruedCommission: 0,
    user: extras?.user ?? USER,
    client: extras?.client ?? DEMO_CLIENT,
    bankAccounts: extras?.bankAccounts ?? DEMO_BANK_ACCOUNTS,
    documents: extras?.documents ?? DEMO_DOCUMENTS,
    applications: extras?.applications ?? [],
    advances,
    archived,
  };
}

/** Глубокая копия снимка — сценарии и localStorage не мутируют сиды. */
export function cloneAccount(account: AccountSnapshot): AccountSnapshot {
  return structuredClone(account);
}

export const DEFAULT_ACCOUNT: AccountSnapshot = snapshotFromAdvances(
  [DEMO_ACTIVE_ADVANCE],
  DEMO_ARCHIVED_DEFAULT,
  TOTAL_LIMIT,
  { applications: [DEMO_APPLICATION_REJECTED] },
);

export const EMPTY_ACCOUNT: AccountSnapshot = snapshotFromAdvances(
  [],
  DEMO_ARCHIVED_DEFAULT,
  TOTAL_LIMIT,
);

/** available 0 = total − Σ outstanding (5 670 000 + 2 430 000), без override. */
export const EXHAUSTED_ACCOUNT: AccountSnapshot = snapshotFromAdvances(
  [EXHAUSTED_ADVANCE_59745, EXHAUSTED_ADVANCE_18385],
  DEMO_ARCHIVED_WITHOUT_59745,
  TOTAL_LIMIT,
);

/** Кабинет с заявкой на рассмотрении при уже выданном авансе. */
export const PENDING_APPLICATION_ACCOUNT: AccountSnapshot = snapshotFromAdvances(
  [DEMO_ACTIVE_ADVANCE],
  DEMO_ARCHIVED_DEFAULT,
  TOTAL_LIMIT,
  { applications: [DEMO_APPLICATION_UNDER_REVIEW] },
);

/** Новый клиент: первая заявка на рассмотрении → предварительный лимит. */
export const PRELIMINARY_ACCOUNT: AccountSnapshot = snapshotFromAdvances(
  [],
  [],
  TOTAL_LIMIT,
  { applications: [DEMO_APPLICATION_UNDER_REVIEW] },
);

/** Незавершённая заявка: нужны документы (первая заявка — без готового KYC). */
export const NEEDS_DOCUMENTS_ACCOUNT: AccountSnapshot = snapshotFromAdvances(
  [],
  [],
  TOTAL_LIMIT,
  { applications: [DEMO_APPLICATION_NEEDS_DOCUMENTS], documents: [], bankAccounts: [] },
);

/** Незавершённая заявка: нужны реквизиты. */
export const NEEDS_BANK_ACCOUNT: AccountSnapshot = snapshotFromAdvances(
  [],
  [],
  TOTAL_LIMIT,
  { applications: [DEMO_APPLICATION_NEEDS_BANK] },
);

const DEMO_OVERDUE_TRANSACTIONS = sortTransactionsNewestFirst([
  {
    id: 'tx-adv-zv-2026-59745-issue',
    date: '26.09.2026',
    type: 'issue',
    amount: 8_100_000,
    principal: 8_100_000,
    interest: null,
  },
  {
    id: 'tx-adv-zv-2026-59745-repay-1',
    date: '20.04.2027',
    type: 'repayment',
    amount: 7_792_000,
    principal: 7_780_000,
    interest: 12_000,
  },
]);

/** Карточка Overdue `66:9271` — остаток 320 000 ₽ как на макете. */
export const DEMO_OVERDUE_ADVANCE: Advance = {
  id: 'adv-zv-2026-59745',
  agreement: 'ZV-2026-59745',
  date: '26.09.2026',
  status: 'overdue',
  originalAmount: 8_100_000,
  outstanding: 320_000,
  dailyRatePercent: DAILY_RATE_PERCENT,
  userRevenueShare: 50,
  periodQuarters: 4,
  deferralQuarters: 1,
  firstPaymentDate: '20.04.2027',
  expectedRepaymentDate: '20.10.2027',
  transactions: DEMO_OVERDUE_TRANSACTIONS,
};

export const OVERDUE_ACCOUNT: AccountSnapshot = snapshotFromAdvances(
  [DEMO_OVERDUE_ADVANCE],
  DEMO_ARCHIVED_WITHOUT_59745,
  TOTAL_LIMIT,
);

/**
 * Первая заявка одобрена — полный лимит + progress bar + Informer CTA.
 * Canonical Figma: `84:12174`. Limit-card pattern also matches `166:17299`.
 */
export const FIRST_APPROVED_ACCOUNT: AccountSnapshot = snapshotFromAdvances(
  [],
  [],
  TOTAL_LIMIT,
  { applications: [DEMO_APPLICATION_APPROVED] },
);

/**
 * Figma Dashboard Default `12:11094` / сценарий «Все статусы»:
 * лимит 5 670 000 / 8 100 000, без Informer; таблица — 3 заявки + действующий + просрочен.
 * usedLimit карточки = 2 430 000 (как на макете); outstanding авансов в таблице — демо-витрина статусов.
 */
const ALL_STATUSES_ACTIVE_TX = sortTransactionsNewestFirst([
  {
    id: 'tx-adv-zv-2026-18385-all-issue',
    date: '24.09.2026',
    type: 'issue',
    amount: TOTAL_LIMIT,
    principal: TOTAL_LIMIT,
    interest: null,
  },
  {
    id: 'tx-adv-zv-2026-18385-all-repay',
    date: '20.11.2026',
    type: 'repayment',
    amount: TOTAL_LIMIT - ISSUE_AMOUNT,
    principal: TOTAL_LIMIT - ISSUE_AMOUNT,
    interest: null,
  },
]);

const ALL_STATUSES_ACTIVE: Advance = {
  id: 'adv-zv-2026-18385-all',
  agreement: 'ZV-2026-18385',
  date: '24.09.2026',
  status: 'active',
  originalAmount: TOTAL_LIMIT,
  outstanding: outstandingFromTransactions(ALL_STATUSES_ACTIVE_TX),
  dailyRatePercent: DAILY_RATE_PERCENT,
  userRevenueShare: 50,
  periodQuarters: 4,
  deferralQuarters: 1,
  firstPaymentDate: '24.12.2026',
  expectedRepaymentDate: '24.09.2027',
  transactions: ALL_STATUSES_ACTIVE_TX,
};

const ALL_STATUSES_OVERDUE_TX = sortTransactionsNewestFirst([
  {
    id: 'tx-adv-zv-2026-84155-issue',
    date: '02.10.2026',
    type: 'issue',
    amount: 1_563_300,
    principal: 1_563_300,
    interest: null,
  },
]);

const ALL_STATUSES_OVERDUE: Advance = {
  id: 'adv-zv-2026-84155',
  agreement: 'ZV-2026-84155',
  date: '02.10.2026',
  status: 'overdue',
  originalAmount: 1_563_300,
  outstanding: outstandingFromTransactions(ALL_STATUSES_OVERDUE_TX),
  dailyRatePercent: DAILY_RATE_PERCENT,
  userRevenueShare: 50,
  periodQuarters: 4,
  deferralQuarters: 1,
  firstPaymentDate: '02.01.2027',
  expectedRepaymentDate: '02.10.2027',
  transactions: ALL_STATUSES_OVERDUE_TX,
};

const ALL_STATUSES_APP_REVIEW: AdvanceApplication = {
  ...DEMO_APPLICATION_UNDER_REVIEW,
  id: 'app-2026-all-review',
  amount: TOTAL_LIMIT,
};

const ALL_STATUSES_APP_APPROVED: AdvanceApplication = {
  ...DEMO_APPLICATION_APPROVED,
  id: 'app-2026-all-approved',
  amount: 480_000,
};

const ALL_STATUSES_APP_SIGNATURE: AdvanceApplication = {
  ...DEMO_APPLICATION_APPROVED,
  id: 'app-2026-all-signature',
  amount: 320_000,
  status: 'awaiting_signature',
};

const ALL_STATUSES_BASE = snapshotFromAdvances(
  [ALL_STATUSES_ACTIVE, ALL_STATUSES_OVERDUE],
  [],
  TOTAL_LIMIT,
  {
    applications: [
      ALL_STATUSES_APP_REVIEW,
      ALL_STATUSES_APP_APPROVED,
      ALL_STATUSES_APP_SIGNATURE,
    ],
  },
);

/** Карточка лимита как в `12:11094` (available 5 670 000), независимо от суммы outstanding витрины. */
export const ALL_STATUSES_ACCOUNT: AccountSnapshot = {
  ...ALL_STATUSES_BASE,
  availableLimit: TOTAL_LIMIT - ISSUE_AMOUNT,
  usedLimit: ISSUE_AMOUNT,
  outstanding: ISSUE_AMOUNT,
  principal: ISSUE_AMOUNT,
};

export type PrototypeScenario =
  | 'default'
  | 'empty'
  | 'exhausted'
  | 'first-approved'
  | 'needs-documents'
  | 'needs-bank'
  | 'overdue'
  | 'all-statuses'
  | 'profile-bank-empty'
  | 'rejected';

export const SCENARIO_LABELS: Record<PrototypeScenario, string> = {
  /** Figma Archive / Populated `35:19264` (+ активный аванс). На ЛК — «Частичный лимит». */
  default: 'Архив заполнен',
  /** Figma `83:11996` — предварительный лимит + первая заявка; архив пуст `35:18617`. */
  empty: 'Новый клиент (архив пуст)',
  exhausted: 'Лимит исчерпан',
  'first-approved': 'Первая заявка одобрена',
  'needs-documents': 'Нужны документы',
  'needs-bank': 'Нужны реквизиты',
  overdue: 'Просроченный аванс',
  'all-statuses': 'Все статусы',
  'profile-bank-empty': 'Профиль: нет реквизитов',
  rejected: 'Отказ',
};

/**
 * Кабинет только с отклонённой заявкой (Figma Rejected): без активных авансов,
 * пустой блок лимита + Informer; заявка в архиве.
 */
export const REJECTED_ACCOUNT: AccountSnapshot = snapshotFromAdvances(
  [],
  DEMO_ARCHIVED_DEFAULT,
  TOTAL_LIMIT,
  { applications: [DEMO_APPLICATION_REJECTED] },
);

export function accountForScenario(scenario: PrototypeScenario): AccountSnapshot {
  /** «Новый клиент» = First Application Pending (`83:11996`), не blank EMPTY. */
  if (scenario === 'empty') return cloneAccount(PRELIMINARY_ACCOUNT);
  if (scenario === 'exhausted') return cloneAccount(EXHAUSTED_ACCOUNT);
  if (scenario === 'first-approved') return cloneAccount(FIRST_APPROVED_ACCOUNT);
  if (scenario === 'needs-documents') return cloneAccount(NEEDS_DOCUMENTS_ACCOUNT);
  if (scenario === 'needs-bank') return cloneAccount(NEEDS_BANK_ACCOUNT);
  if (scenario === 'overdue') return cloneAccount(OVERDUE_ACCOUNT);
  if (scenario === 'all-statuses') return cloneAccount(ALL_STATUSES_ACCOUNT);
  if (scenario === 'rejected') return cloneAccount(REJECTED_ACCOUNT);
  if (scenario === 'profile-bank-empty') {
    const base = cloneAccount(DEFAULT_ACCOUNT);
    return { ...base, bankAccounts: [] };
  }
  return cloneAccount(DEFAULT_ACCOUNT);
}

/** Обновить статус заявки в снимке (демо-действия панели). */
export function withApplicationStatus(
  account: AccountSnapshot,
  applicationId: string,
  status: ApplicationStatus,
): AccountSnapshot {
  return {
    ...account,
    applications: account.applications.map((app) =>
      app.id === applicationId ? { ...app, status } : app,
    ),
  };
}

export function createInitialAccount(): AccountSnapshot {
  return cloneAccount(DEFAULT_ACCOUNT);
}

/** Демо-пароль существующего клиента (правила макета: 8+, заглавная, цифра). */
export const DEMO_PASSWORD = 'Credo2026';

/** Email из приглашения на регистрацию (макет Registration). */
export const INVITE_EMAIL = 'ilya@musicstore.ru';

/** Кабинет после регистрации нового клиента — без авансов и заявок. */
export function createRegisteredClientAccount(email: string): AccountSnapshot {
  const local = email.split('@')[0] || 'client';
  const displayName = local.charAt(0).toUpperCase() + local.slice(1);
  const initials = displayName.slice(0, 2).toUpperCase();
  return snapshotFromAdvances([], [], TOTAL_LIMIT, {
    user: { name: displayName, initials, role: 'Правообладатель' },
    client: {
      ...DEMO_CLIENT,
      legalName: '—',
      inn: '—',
      kpp: '—',
      legalAddress: '—',
      fullName: displayName,
      email,
      phone: '—',
    },
    bankAccounts: [],
    documents: [],
    applications: [],
  });
}

export function isDemoClientEmail(email: string): boolean {
  return email.trim().toLowerCase() === DEMO_CLIENT.email.toLowerCase();
}

function uniqueIds(ids: string[], label: string): void {
  const seen = new Set<string>();
  for (const id of ids) {
    if (!id) throw new Error(`${label}: empty id`);
    if (seen.has(id)) throw new Error(`${label}: duplicate id ${id}`);
    seen.add(id);
  }
}

/** Инварианты демоданных (для самопроверки этапа). */
export function assertDemoDataConsistency(account: AccountSnapshot = DEFAULT_ACCOUNT): void {
  if (account.preliminaryLimit !== TOTAL_LIMIT) {
    throw new Error(`preliminaryLimit must be ${TOTAL_LIMIT}`);
  }
  if (account.totalLimit !== account.preliminaryLimit) {
    throw new Error('totalLimit must equal preliminaryLimit');
  }
  if (account.usedLimit + account.availableLimit !== account.totalLimit) {
    throw new Error('usedLimit + availableLimit must equal totalLimit');
  }
  if (account.outstanding !== account.principal) {
    throw new Error('outstanding must equal principal');
  }
  if (account.client.fullName !== account.user.name) {
    throw new Error('client.fullName must match user.name');
  }

  uniqueIds(
    account.advances.map((a) => a.id).concat(account.archived.map((a) => a.id)),
    'advances',
  );
  uniqueIds(
    account.advances.flatMap((a) => a.transactions.map((t) => t.id)).concat(
      account.archived.flatMap((a) => a.transactions.map((t) => t.id)),
    ),
    'transactions',
  );
  uniqueIds(
    account.bankAccounts.map((b) => b.id),
    'bankAccounts',
  );
  uniqueIds(
    account.documents.map((d) => d.id),
    'documents',
  );
  uniqueIds(
    account.applications.map((a) => a.id),
    'applications',
  );

  const bankIds = new Set(account.bankAccounts.map((b) => b.id));
  const docIds = new Set(account.documents.map((d) => d.id));
  for (const app of account.applications) {
    if (app.bankAccountId && !bankIds.has(app.bankAccountId)) {
      throw new Error(`${app.id}: unknown bankAccountId`);
    }
    for (const docId of app.documentIds) {
      if (!docIds.has(docId)) throw new Error(`${app.id}: unknown document ${docId}`);
    }
  }

  const defaults = account.bankAccounts.filter((b) => b.isDefault);
  if (account.bankAccounts.length > 0 && defaults.length !== 1) {
    throw new Error('exactly one default bank account required');
  }

  for (const advance of account.advances) {
    if (advance.status !== 'active' && advance.status !== 'overdue') {
      throw new Error(`${advance.agreement}: advances list must use status active|overdue`);
    }
  }
  for (const advance of account.archived) {
    if (advance.status !== 'archived') {
      throw new Error(`${advance.agreement}: archive must use status archived`);
    }
  }

  for (const advance of [...account.advances, ...account.archived]) {
    const fromTx = outstandingFromTransactions(advance.transactions);
    if (advance.outstanding !== fromTx) {
      throw new Error(`${advance.agreement}: outstanding ≠ transactions`);
    }
    const issue = advance.transactions.find((t) => t.type === 'issue');
    if (!issue) throw new Error(`${advance.agreement}: missing issue`);
    if (parseRuDate(advance.expectedRepaymentDate) < parseRuDate(advance.date)) {
      throw new Error(`${advance.agreement}: repayment before issue`);
    }
    if (parseRuDate(advance.firstPaymentDate) < parseRuDate(advance.date)) {
      throw new Error(`${advance.agreement}: first payment before issue`);
    }
    for (const tx of advance.transactions) {
      if (tx.type === 'repayment' && parseRuDate(tx.date) < parseRuDate(advance.date)) {
        throw new Error(`${advance.agreement}: repayment tx before issue`);
      }
      if (tx.interest != null && tx.amount !== tx.principal + tx.interest) {
        throw new Error(`${advance.agreement}: amount ≠ principal + interest`);
      }
    }
    const sorted = sortTransactionsNewestFirst(advance.transactions);
    if (sorted.map((t) => t.id).join() !== advance.transactions.map((t) => t.id).join()) {
      throw new Error(`${advance.agreement}: transactions not newest-first`);
    }
  }

  if (DEMO_ACTIVE_ADVANCE.outstanding !== ISSUE_AMOUNT) {
    throw new Error('demo outstanding mismatch');
  }
  if (DEFAULT_ACCOUNT.availableLimit !== TOTAL_LIMIT - ISSUE_AMOUNT) {
    throw new Error('default available limit must be 5 670 000');
  }
  if (DEMO_ACTIVE_ADVANCE.deferralQuarters !== 1) {
    throw new Error('deferral must be 1 quarter');
  }
  if (DEMO_ACTIVE_ADVANCE.firstPaymentDate !== '24.12.2026') {
    throw new Error('first payment date mismatch');
  }
  if (DEMO_ACTIVE_ADVANCE.expectedRepaymentDate !== '24.09.2027') {
    throw new Error('expected repayment date mismatch');
  }
}
