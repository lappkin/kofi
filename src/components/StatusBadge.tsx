import type { TableStatus } from '@/lib/status';
import { TABLE_STATUS_LABELS, statusTone } from '@/lib/status';

/** Цвета из DS Status strip `93:12386` (fill 15% + text); muted — Archive «Погашен». */
const TONE_CLASS: Record<ReturnType<typeof statusTone>, string> = {
  success: 'bg-[#2FC26E26] text-[#2FC26E]',
  neutral: 'bg-[#2A77EF26] text-[#2A77EF]',
  warning: 'bg-[#FA931326] text-[#FA9313]',
  error: 'bg-[#F53C1426] text-[#F53C14]',
  muted: 'bg-[#9D9D9C26] text-[#9D9D9C]',
};

/**
 * Figma `166:17299` Incomplete Documents — row badge «Одобрена» (success),
 * while flow status remains `needs_documents` for Informer / stepper.
 */
function badgePresentation(status: TableStatus): {
  label: string;
  tone: ReturnType<typeof statusTone>;
} {
  if (status === 'needs_documents') {
    return { label: TABLE_STATUS_LABELS.approved, tone: 'success' };
  }
  return { label: TABLE_STATUS_LABELS[status], tone: statusTone(status) };
}

export function StatusBadge({
  status,
  label: labelOverride,
}: {
  status: TableStatus;
  /** Архив: rejected → «Отказ» (`35:19264`). */
  label?: string;
}) {
  const presentation = badgePresentation(status);
  const label = labelOverride ?? presentation.label;
  const tone = presentation.tone;

  return (
    <span
      className={`inline-flex max-w-full shrink-0 items-center justify-center whitespace-nowrap rounded-badge px-3 py-1 text-[12px] font-medium leading-4 ${TONE_CLASS[tone]}`}
    >
      {label}
    </span>
  );
}
