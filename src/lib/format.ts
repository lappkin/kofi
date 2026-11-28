const ru = 'ru-RU';
const NBSP = '\u00A0';

export function formatCurrency(value: number): string {
  if (!Number.isFinite(value)) return '—';
  const grouped = new Intl.NumberFormat(ru, { maximumFractionDigits: 0 }).format(Math.round(value));
  return `${grouped}${NBSP}₽`;
}

export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return '';
  return new Intl.NumberFormat(ru, { maximumFractionDigits: 0 }).format(Math.round(value));
}

export function formatPercent(value: number, digits = 0): string {
  if (!Number.isFinite(value)) return '—';
  return `${new Intl.NumberFormat(ru, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value)}%`;
}

export function formatDailyRate(value: number): string {
  return formatPercent(value, 2);
}

export function parseLooseNumber(raw: string): number | null {
  const cleaned = raw.replace(/[\s\u00A0\u202F]/g, '').replace(/₽/g, '').replace(',', '.');
  if (!cleaned) return null;
  const value = Number(cleaned);
  if (!Number.isFinite(value)) return null;
  return value;
}
