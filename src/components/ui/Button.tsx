import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'text';

const styles: Record<Variant, string> = {
  primary:
    'bg-[#2C1249] text-white hover:bg-[#24103c] disabled:bg-[#c4b7cb] disabled:text-white disabled:cursor-not-allowed',
  secondary:
    'bg-white text-[#2C1249] border border-[#D0D0D0] hover:bg-brandtint disabled:opacity-50',
  text: 'bg-transparent text-[#2C1249] hover:underline px-0 h-auto',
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
      className={`inline-flex h-12 items-center justify-center gap-3 rounded-button px-5 text-[14px] font-medium leading-5 transition-colors ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
