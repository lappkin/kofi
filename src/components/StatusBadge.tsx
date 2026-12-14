import type { TableStatus } from '@/lib/status';
import { TABLE_STATUS_LABELS, statusTone } from '@/lib/status';

/** Цвета из DS Status strip / §07 карточек (fill 15% + text). */
const TONE_CLASS: Record<ReturnType<typeof statusTone>, string> = {
  success: 'bg-[#2FC26E26] text-[#2FC26E]',
  neutral: 'bg-[#2A77EF26] text-[#2A77EF]',
  warning: 'bg-[#FA931326] text-[#FA9313]',
  error: 'bg-[#F53C1426] text-[#F53C14]',
  muted: 'bg-[#9D9D9C26] text-[#9D9D9C]',
};

/**
 * Incomplete docs/bank flows keep internal status for Informer / stepper,
 * but the table badge matches Figma «Одобрена» (`166:17299` / `166:17447`).
 */
function badgePresentation(status: TableStatus): {
  label: string;
  tone: ReturnType<typeof statusTone>;
} {
  if (status === 'needs_documents' || status === 'needs_bank_details') {
    return { label: TABLE_STATUS_LABELS.approved, tone: 'success' };
  }
  return { label: TABLE_STATUS_LABELS[status], tone: statusTone(status) };
}

export function StatusBadge({
  status,
  label: labelOverride,
}: {
  status: TableStatus;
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
