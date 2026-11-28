import type { ReactNode } from 'react';
import { AssetIcon } from '../AssetIcon';
import { BrandMark } from '../BrandMark';
import { icons } from '../icons';
import { USER } from '@/data/mockData';
import { usePrototype, type AppPage } from '@/state/PrototypeContext';
import { isNavActive } from './nav';

const PRIMARY: { page: AppPage; label: string; icon: string; outOfScope?: boolean }[] = [
  { page: 'dashboard', label: 'Личный кабинет', icon: icons.navDashboard },
  { page: 'advances', label: 'Мои авансы', icon: icons.navAdvances, outOfScope: true },
  { page: 'archive', label: 'Архив', icon: icons.navArchive, outOfScope: true },
];

export function VerticalLayout({ children }: { children: ReactNode }) {
  const { page, setPage, showOutOfScopeToast } = usePrototype();

  return (
    <div className="flex min-h-screen bg-bg">
      <aside className="flex w-64 shrink-0 flex-col justify-between bg-sidebar px-4 pb-4 pt-6">
        <div className="flex flex-col gap-8">
          <button
            type="button"
            className="flex items-center gap-2 px-1 text-left"
            onClick={() => setPage('dashboard')}
            aria-label="Ко-Фи Кредо"
          >
            <span className="flex size-7 items-center justify-center rounded-lg bg-brandtint text-[11px] font-bold text-brand">
              КФ
            </span>
            <span>
              <span className="block text-[17px] font-semibold leading-[25px] text-sidebartext">
                КО·ФИ
              </span>
              <span className="block text-[9px] font-medium tracking-[0.28em] text-sidebarmuted">
                КРЕДО
              </span>
            </span>
          </button>
          <div>
            <p className="mb-2 px-3 text-[14px] leading-[17px] text-sidebarmuted">Аванс под роялти</p>
            <nav className="flex flex-col gap-2">
              {PRIMARY.map((item) => {
                const active = !item.outOfScope && isNavActive(page, item.page);
                return (
                  <button
                    key={item.page}
                    type="button"
                    onClick={() =>
                      item.outOfScope ? showOutOfScopeToast() : setPage(item.page)
                    }
                    className={`flex h-11 items-center gap-3 rounded-lg px-3 text-[14px] leading-5 ${
                      active
                        ? 'bg-sidebaractive font-medium text-sidebartext'
                        : 'font-normal text-sidebartext hover:bg-sidebaractive/60'
                    }`}
                  >
                    <AssetIcon src={item.icon} alt="" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>
          <div>
            <p className="mb-2 px-3 text-[14px] leading-[17px] text-sidebarmuted">Поддержка</p>
            <button
              type="button"
              onClick={showOutOfScopeToast}
              className="flex h-11 w-full items-center gap-3 rounded-lg px-3 text-[14px] font-normal leading-5 text-sidebartext hover:bg-sidebaractive/60"
            >
              <AssetIcon src={icons.navHelp} alt="" />
              Помощь
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={showOutOfScopeToast}
          className="flex h-16 items-center gap-3 rounded-[10px] border border-sidebarborder pl-3 pr-2"
        >
          <span className="flex size-9 items-center justify-center rounded-full bg-sidebaractive text-[14px] font-medium text-sidebartext">
            {USER.initials}
          </span>
          <span className="min-w-0 text-left">
            <span className="block truncate text-[14px] font-medium leading-[19px] text-sidebartext">
              {USER.name}
            </span>
            <span className="block text-[11px] leading-4 text-sidebarmuted">{USER.role}</span>
          </span>
        </button>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[72px] items-center justify-between border-b border-border bg-white px-8">
          <div className="flex items-center gap-4">
            <BrandMark compact />
            <span className="text-[14px] leading-5 text-muted">/ Аванс под роялти</span>
          </div>
          <button
            type="button"
            className="flex items-center gap-2 text-[14px] leading-[19px] text-muted hover:text-ink"
            onClick={showOutOfScopeToast}
          >
            <AssetIcon src={icons.bellHeader} alt="" />
            Уведомления
          </button>
        </header>
        <main className="min-w-0 flex-1 px-8 pb-24 pt-10">{children}</main>
      </div>
    </div>
  );
}
