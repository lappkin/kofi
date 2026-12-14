import type { AccountSnapshot, BankAccount } from '@/data/mockData';

export function maskAccountNumber(accountNumber: string): string {
  if (accountNumber.length < 8) return accountNumber;
  return `${accountNumber.slice(0, 5)} ••• ${accountNumber.slice(-4)}`;
}

export function getDefaultBankAccount(account: AccountSnapshot): BankAccount | null {
  return account.bankAccounts.find((b) => b.isDefault) ?? account.bankAccounts[0] ?? null;
}

export function getDefaultBankAccountId(account: AccountSnapshot): string | null {
  return getDefaultBankAccount(account)?.id ?? null;
}

export type BankFormValues = {
  accountNumber: string;
  bik: string;
  bankName: string;
  correspondentAccount: string;
};

export type BankFormErrors = Partial<Record<keyof BankFormValues, string>>;

export function validateBankForm(values: BankFormValues): BankFormErrors {
  const errors: BankFormErrors = {};
  if (!/^\d{20}$/.test(values.accountNumber)) {
    errors.accountNumber = 'Введите корректный расчётный счёт';
  }
  if (!/^\d{9}$/.test(values.bik)) {
    errors.bik = 'Введите корректный БИК';
  }
  if (!values.bankName.trim()) {
    errors.bankName = 'Выберите БИК из списка подсказок';
  }
  if (!/^\d{20}$/.test(values.correspondentAccount)) {
    errors.correspondentAccount = 'Выберите БИК из списка подсказок';
  }
  return errors;
}

export function isBankFormValid(values: BankFormValues): boolean {
  return Object.keys(validateBankForm(values)).length === 0;
}

export function withSingleDefault(
  accounts: BankAccount[],
  defaultId: string,
): BankAccount[] {
  return accounts.map((b) => ({ ...b, isDefault: b.id === defaultId }));
}
