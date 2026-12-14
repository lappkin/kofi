import type { InputHTMLAttributes } from 'react';

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
};

export function TextField({ label, error, className = '', disabled, id, ...props }: Props) {
  const inputId = id ?? label;

  return (
    <label className="flex w-full flex-col gap-2">
      <span className="text-[14px] font-medium leading-5 text-black">{label}</span>
      <input
        id={inputId}
        disabled={disabled}
        className={`h-[52px] w-full rounded-input border px-4 text-[15px] leading-5 text-ink outline-none placeholder:text-soft ${
          disabled ? 'cursor-not-allowed bg-bg text-soft' : 'bg-surface'
        } ${error ? 'border-danger' : 'border-line'} ${className}`}
        {...props}
      />
      {error ? <span className="text-[14px] leading-5 text-danger">{error}</span> : null}
    </label>
  );
}
