/** Демо-справочник БИК (без реального DaData). */
export type BankDirectoryEntry = {
  bik: string;
  bankName: string;
  correspondentAccount: string;
};

export const DEMO_BANK_DIRECTORY: BankDirectoryEntry[] = [
  {
    bik: '044525974',
    bankName: 'АО «Т-Банк»',
    correspondentAccount: '30101810145250000974',
  },
  {
    bik: '044525225',
    bankName: 'ПАО Сбербанк',
    correspondentAccount: '30101810400000000225',
  },
  {
    bik: '044525593',
    bankName: 'АО «Альфа-Банк»',
    correspondentAccount: '30101810200000000593',
  },
];

export function findBankByBik(bik: string): BankDirectoryEntry | undefined {
  return DEMO_BANK_DIRECTORY.find((entry) => entry.bik === bik);
}

export function suggestBanksByBik(query: string, limit = 5): BankDirectoryEntry[] {
  const digits = query.replace(/\D/g, '');
  if (!digits) return DEMO_BANK_DIRECTORY.slice(0, limit);
  return DEMO_BANK_DIRECTORY.filter((entry) => entry.bik.startsWith(digits)).slice(0, limit);
}
