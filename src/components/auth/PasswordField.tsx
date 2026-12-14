import { Eye, EyeOff } from 'lucide-react';
import { useState, type InputHTMLAttributes } from 'react';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label: string;
  error?: string;
  /** Показывать глаз только если есть в макете экрана. */
  revealToggle?: boolean;
};

export function PasswordField({
  label,
  error,
  className = '',
  id,
  revealToggle = false,
  ...props
}: Props) {
  const [visible, setVisible] = useState(false);
  const inputId = id ?? label;

  return (
    <label className="flex w-full flex-col gap-2">
      <span className="text-[14px] font-medium leading-5 text-black">{label}</span>
      <span
        className={`flex h-[52px] items-center rounded-[14px] border bg-white px-4 ${
          error ? 'border-[#F53C14]' : 'border-[#D0D0D0]'
        }`}
      >
        <input
          id={inputId}
          type={visible ? 'text' : 'password'}
          className={`min-w-0 flex-1 bg-transparent text-[15px] leading-5 text-black outline-none placeholder:text-[#9D9D9C] ${className}`}
          {...props}
        />
        {revealToggle ? (
          <button
            type="button"
            className="ml-2 shrink-0 text-[#9D9D9C] hover:text-black"
            aria-label={visible ? 'Скрыть пароль' : 'Показать пароль'}
            onClick={() => setVisible((v) => !v)}
          >
            {visible ? (
              <EyeOff className="size-5" strokeWidth={1.75} />
            ) : (
              <Eye className="size-5" strokeWidth={1.75} />
            )}
          </button>
        ) : null}
      </span>
      {error ? <span className="text-[14px] leading-5 text-[#F53C14]">{error}</span> : null}
    </label>
  );
}
