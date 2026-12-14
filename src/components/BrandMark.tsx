import credoLogo from '@/assets/credo-logo.svg';

export function BrandMark({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <img
        src={credoLogo}
        alt="Ко-Фи Кредо"
        width={79}
        height={32}
        className="block h-8 w-auto"
      />
    );
  }

  return (
    <img
      src={credoLogo}
      alt="Ко-Фи Кредо"
      width={118}
      height={47.552}
      className="block h-[47.552px] w-[118px] max-w-none"
    />
  );
}
