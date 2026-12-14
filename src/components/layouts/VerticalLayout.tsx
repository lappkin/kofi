import type { ReactNode } from 'react';
import { AssetIcon } from '../AssetIcon';
import { BrandMark } from '../BrandMark';
import { icons } from '../icons';
import { usePrototype, type AppPage } from '@/state/PrototypeContext';
import { isNavActive } from './nav';

const PRIMARY: { page: AppPage; label: string; icon: string }[] = [
  { page: 'dashboard', label: 'Личный кабинет', icon: icons.navDashboard },
  { page: 'archive', label: 'Архив', icon: icons.navArchive },
  { page: 'profile', label: 'Профиль', icon: icons.navProfile },
];

function shortDisplayName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length < 2) return fullName;
  const [last, first, middle] = parts;
  const initials = [first, middle]
    .filter(Boolean)
    .map((part) => `${part[0]}.`)
    .join(' ');
  return `${last} ${initials}`.trim();
}

export function VerticalLayout({ children }: { children: ReactNode }) {
  const { page, setPage, account, logout } = usePrototype();
  const user = account.user;
  const client = account.client;

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden bg-authbg font-sans text-ink">
      <header className="relative z-10 flex h-[72px] max-h-[72px] min-h-[72px] w-full shrink-0 items-center justify-between bg-white py-2 pl-12 pr-6">
        <button
          type="button"
          className="flex items-center justify-center"
          onClick={() => setPage('dashboard')}
          aria-label="Ко-Фи Кредо"
        >
          <BrandMark />
        </button>
        <div className="flex min-h-10 items-center justify-end">
          <button
            type="button"
            className="flex items-center rounded-button p-2 text-left"
            onClick={() => setPage('profile')}
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-button bg-[#D0D0D026]">
              <AssetIcon src={icons.headerUser} alt="" />
            </span>
            <span className="mx-3 flex min-w-0 flex-col items-start justify-center">
              <span className="block truncate text-[14px] font-normal leading-5 text-black">
                {shortDisplayName(user.name)}
              </span>
              <span className="block truncate text-[12px] font-normal leading-4 text-muted">
                {client.legalName}
              </span>
            </span>
            <span className="flex size-10 shrink-0 items-center justify-center rounded-control">
              <AssetIcon src={icons.headerChevronDown} alt="" />
            </span>
          </button>
          <span className="h-10 w-px shrink-0 bg-[#9D9D9C26]" aria-hidden />
          <span className="inline-flex h-10 w-2 shrink-0" aria-hidden />
          <button
            type="button"
            className="flex size-10 shrink-0 items-center justify-center rounded-control hover:bg-authbg"
            aria-label="Выйти"
            onClick={logout}
          >
            <AssetIcon src={icons.headerExit} alt="" />
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="flex h-full w-[270px] shrink-0 flex-col overflow-y-auto bg-white">
          <nav className="flex w-full shrink-0 flex-col pt-4">
            {PRIMARY.map((item) => {
              const active = isNavActive(page, item.page);
              return (
                <div key={item.page} className="flex h-12 w-full shrink-0 items-center px-3 py-1">
                  <button
                    type="button"
                    onClick={() => setPage(item.page)}
                    className={`flex h-10 min-w-0 flex-1 items-center gap-1 rounded-[12px] py-1 pl-1 pr-2 text-left text-[14px] leading-5 text-[#202124] ${
                      active
                        ? 'bg-[#D0D0D033] font-medium'
                        : 'font-normal hover:bg-[#D0D0D01A]'
                    }`}
                  >
                    {active ? (
                      <span className="h-8 w-0.5 shrink-0 rounded-[1px] bg-[#9D9D9C]" aria-hidden />
                    ) : null}
                    <span className="inline-flex size-8 shrink-0 items-center justify-center">
                      <AssetIcon src={item.icon} alt="" />
                    </span>
                    <span className="min-w-0 flex-1">{item.label}</span>
                  </button>
                </div>
              );
            })}
          </nav>

          <div className="mt-auto flex w-full shrink-0 flex-col gap-3 px-4 pb-5 pt-4">
            <div className="flex h-2 w-full shrink-0 flex-col items-start pb-1">
              <div className="h-px w-full bg-[#9AA3B059]" aria-hidden />
            </div>
            <p className="shrink-0 text-[12px] font-normal leading-normal text-[#9D9D9C]">
              Ваш менеджер
            </p>
            <div className="flex w-full shrink-0 items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-[20px] bg-[#EDE8F5]">
                <AssetIcon src={icons.user24} alt="" />
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <p className="truncate text-[14px] font-medium leading-normal text-[#202124]">
                  {client.managerName}
                </p>
                <a
                  href={`tel:${client.managerPhone.replace(/\s/g, '')}`}
                  className="w-fit text-[14px] font-normal leading-5 text-[#2A77EF] underline decoration-[#2A77EF] underline-offset-2"
                >
                  {client.managerPhone}
                </a>
                <p className="text-[12px] font-normal leading-normal text-[#9D9D9C]">
                  {client.managerHours}
                </p>
              </div>
            </div>
          </div>
        </aside>

        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto px-10 pb-16 pt-10">
          {children}
        </main>
      </div>
    </div>
  );
}
