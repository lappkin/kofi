import type { ReactNode } from 'react';

export function Card({
  children,
  className = '',
  padding = 'p-6',
}: {
  children: ReactNode;
  className?: string;
  padding?: string;
}) {
  return (
    <section className={`rounded-card bg-surface ${padding} ${className}`}>{children}</section>
  );
}
