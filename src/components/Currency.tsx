import { formatCurrency } from '@/lib/format';

export function Currency({ value, className = '' }: { value: number; className?: string }) {
  return <span className={`whitespace-nowrap ${className}`.trim()}>{formatCurrency(value)}</span>;
}
