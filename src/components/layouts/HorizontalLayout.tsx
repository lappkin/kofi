import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { AssetIcon } from '../AssetIcon';
import { BrandMark } from '../BrandMark';
import { icons } from '../icons';
import { USER } from '@/data/mockData';
import { usePrototype } from '@/state/PrototypeContext';
import { isNavActive, NAV_ITEMS } from './nav';

export function HorizontalLayout({ children }: { children: ReactNode }) {
  const { page, setPage, showOutOfScopeToast } = usePrototype();

  return (
    <div className="min-h-screen bg-bg">
      <header className="flex h-[72px] items-center justify-between border-b border-border bg-white px-8 lg:px-16">
        <div className="flex items-center gap-10">
          <button type="button" onClick={() => setPage('dashboard')} aria-label="Ко-Фи Кредо">
            <BrandMark />
          </button>
          <nav className="flex items-center gap-2">
            {NAV_ITEMS.map((item) => {
              const active = !item.outOfScope && isNavActive(page, item.page);
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() =>
                    item.outOfScope ? showOutOfScopeToast() : setPage(item.page)
                  }
                  className={`h-10 rounded-[10px] px-4 text-[14px] leading-5 ${
                    active
                      ? 'bg-brandtint font-semibold text-brand'
                      : 'font-medium text-muted hover:text-ink'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
        <div className="flex items-center gap-6">
          <button
            type="button"
            className="text-muted hover:opacity-80"
            aria-label="Уведомления"
            onClick={showOutOfScopeToast}
          >
            <AssetIcon src={icons.bell} alt="" />
          </button>
          <button
            type="button"
            className="flex items-center gap-2 text-[14px] font-medium leading-5 text-ink"
            onClick={showOutOfScopeToast}
          >
            {USER.name}
            <ChevronDown className="size-4 shrink-0 text-muted" strokeWidth={1.75} aria-hidden />
          </button>
        </div>
      </header>
      <main className="min-w-0 px-8 pb-24 pt-10 lg:px-16">{children}</main>
    </div>
  );
}
