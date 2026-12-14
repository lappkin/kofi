export function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="flex flex-col gap-2">
      <h1 className="text-[32px] font-bold leading-10 text-[#202124]">{title}</h1>
      {subtitle ? (
        <p className="text-[16px] font-normal leading-[23px] text-[#666A73]">{subtitle}</p>
      ) : null}
    </header>
  );
}
