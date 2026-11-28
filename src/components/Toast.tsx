import { Info } from 'lucide-react';

export function Toast({ message, open }: { message: string; open: boolean }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none fixed right-6 top-6 z-[100] max-w-[min(360px,calc(100vw-3rem))] transition-[opacity,transform] duration-200 ease-out ${
        open ? 'translate-y-0 opacity-100' : '-translate-y-1 opacity-0'
      }`}
    >
      <div className="flex items-start gap-3 rounded-xl border border-border bg-white px-4 py-3 shadow-[0_8px_24px_rgba(23,23,23,0.12)]">
        <Info className="mt-0.5 size-4 shrink-0 text-muted" strokeWidth={1.75} aria-hidden />
        <p className="text-[14px] leading-5 text-ink">{message}</p>
      </div>
    </div>
  );
}
