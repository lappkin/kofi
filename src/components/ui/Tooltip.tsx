import { useId, useState, type ReactNode } from 'react';

/** Tooltip — Figma `440:17335`: чёрный фон, белый текст 12/16. */
export function Tooltip({ label, children }: { label: string; children: ReactNode }) {
  const id = useId();
  const [open, setOpen] = useState(false);

  return (
    <span
      className="relative inline-flex items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      <button
        type="button"
        className="inline-flex items-center gap-1 text-inherit"
        aria-describedby={open ? id : undefined}
      >
        {children}
      </button>
      {open && (
        <span
          id={id}
          role="tooltip"
          className="absolute right-0 top-full z-20 mt-2 max-w-[412px] rounded-control bg-black px-3 py-2 text-left text-[12px] font-normal leading-4 text-white shadow-lg"
        >
          {label}
        </span>
      )}
    </span>
  );
}
