import { describe, expect, it } from 'vitest';
import { DEMO_BANK_ACCOUNTS, createInitialAccount } from '@/data/mockData';
import {
  getDefaultBankAccountId,
  isBankFormValid,
  maskAccountNumber,
  validateBankForm,
  withSingleDefault,
} from './bankAccounts';

describe('bankAccounts', () => {
  it('masks account number for display', () => {
    expect(maskAccountNumber('40817810000000012345')).toBe('40817 ••• 2345');
  });

  it('returns the default bank account id', () => {
    const account = createInitialAccount();
    expect(getDefaultBankAccountId(account)).toBe('bank-tbank-40702');
  });

  it('keeps exactly one default when switching primary', () => {
    const next = withSingleDefault(DEMO_BANK_ACCOUNTS, 'bank-sber-40702');
    expect(next.filter((b) => b.isDefault)).toHaveLength(1);
    expect(next.find((b) => b.id === 'bank-sber-40702')?.isDefault).toBe(true);
  });

  it('validates account and bik lengths', () => {
    expect(
      validateBankForm({
        accountNumber: '407028109',
        bik: '04452',
        bankName: '',
        correspondentAccount: '',
      }),
    ).toMatchObject({
      accountNumber: 'Введите корректный расчётный счёт',
      bik: 'Введите корректный БИК',
    });

    expect(
      isBankFormValid({
        accountNumber: '40702810900000000001',
        bik: '044525974',
        bankName: 'АО «Т-Банк»',
        correspondentAccount: '30101810145250000974',
      }),
    ).toBe(true);
  });
});
