import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { AssetIcon } from './AssetIcon';
import { icons } from './icons';
import { Button } from './ui/Button';

type Props = {
  title: string;
  /** Optional — Exhausted Informer (`82:11843`) is title + CTA only. */
  description?: string;
  step?: string;
  cta?: string;
  onCta?: () => void;
  /** Опциональная кнопка закрытия — для сценария Informer Closed */
  onDismiss?: () => void;
  className?: string;
  children?: ReactNode;
};

/** Кредо / Informer `166:17298` — warning surface, icon 24, title 18, CTA снизу. */
export function Informer({
  title,
  description,
  step,
  cta,
  onCta,
  onDismiss,
  className = '',
  children,
}: Props) {
  return (
    <div
      className={`relative flex w-full items-start gap-3 rounded-[12px] bg-[#FA93131A] p-4 ${className}`}
      role="status"
    >
      <span className="shrink-0" aria-hidden>
        <AssetIcon src={icons.warning} alt="" />
      </span>
      <div className={`flex min-w-0 flex-1 flex-col gap-3 ${onDismiss ? 'pr-8' : ''}`}>
        <p className="text-[18px] font-medium leading-6 text-ink">{title}</p>
        {description ? (
          <p className="text-[14px] font-normal leading-5 text-ink">{description}</p>
        ) : null}
        {step ? <p className="text-[14px] font-normal leading-5 text-muted">{step}</p> : null}
        {children}
        {cta ? (
          <div className="pt-2">
            <Button
              className="!h-10 min-h-[40px] min-w-[128px] !rounded-[12px] px-4 py-1 text-[14px] font-medium leading-5"
              onClick={onCta}
            >
              {cta}
            </Button>
          </div>
        ) : null}
      </div>
      {onDismiss ? (
        <button
          type="button"
          className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-control text-muted hover:bg-white/60 hover:text-ink"
          aria-label="Скрыть"
          onClick={onDismiss}
        >
          <X className="size-5" strokeWidth={1.75} aria-hidden />
        </button>
      ) : null}
    </div>
  );
}
