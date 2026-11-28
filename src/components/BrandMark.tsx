export function BrandMark({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <span className="text-[20px] font-bold leading-[29px] text-brand">КО·ФИ</span>
    );
  }

  return (
    <span className="flex w-[120px] flex-col items-start">
      <span className="text-[26px] font-bold leading-9 text-brand">КО·ФИ</span>
      <span className="text-[9px] font-medium leading-[13px] tracking-[0.42em] text-muted">
        К Р Е Д О
      </span>
    </span>
  );
}
