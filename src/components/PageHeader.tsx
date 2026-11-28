export function PageHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="flex flex-col gap-2">
      <h1 className="text-[32px] font-semibold leading-10 text-ink">{title}</h1>
      <p className="text-[16px] font-normal leading-[23px] text-muted">{subtitle}</p>
    </header>
  );
}
