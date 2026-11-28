import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'text';

const styles: Record<Variant, string> = {
  primary:
    'bg-brand text-white hover:bg-[#2a1238] disabled:bg-[#c4b7cb] disabled:text-white disabled:cursor-not-allowed',
  secondary:
    'bg-white text-brand border border-border hover:bg-brandtint disabled:opacity-50',
  text: 'bg-transparent text-brand hover:underline px-0 h-auto',
};

export function Button({
  variant = 'primary',
  children,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={`inline-flex h-12 items-center justify-center gap-3 rounded-xl px-5 text-[14px] font-semibold leading-5 transition-colors ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
