import { describe, expect, it } from 'vitest';
import {
  formatCurrency,
  formatDailyRate,
  formatNumber,
  formatPercent,
  parseLooseNumber,
} from './format';

describe('formatters', () => {
  it('formats currency with a Russian locale and a ruble sign', () => {
    const grouped = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(538_875);
    expect(formatCurrency(538_875)).toBe(`${grouped}\u00A0₽`);
    expect(formatCurrency(538_875).includes('\u00A0₽')).toBe(true);
    expect(formatCurrency(0)).toBe('0\u00A0₽');
  });

  it('does not render NaN or Infinity', () => {
    expect(formatCurrency(Number.NaN)).toBe('—');
    expect(formatCurrency(Number.POSITIVE_INFINITY)).toBe('—');
    expect(formatPercent(Number.NaN)).toBe('—');
    expect(formatNumber(Number.NaN)).toBe('');
  });

  it('formats the daily rate as 0,07% without a / день suffix', () => {
    expect(formatDailyRate(0.07)).toBe('0,07%');
  });

  it('parses loosely typed numeric input', () => {
    expect(parseLooseNumber('300 000')).toBe(300_000);
    expect(parseLooseNumber('300000,5')).toBe(300000.5);
    expect(parseLooseNumber('abc')).toBeNull();
    expect(parseLooseNumber('')).toBeNull();
  });
});
