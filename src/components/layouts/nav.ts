import type { AppPage } from '@/state/PrototypeContext';

export const NAV_ITEMS: { page: AppPage; label: string; outOfScope?: boolean }[] = [
  { page: 'dashboard', label: 'Личный кабинет' },
  { page: 'advances', label: 'Мои авансы' },
  { page: 'archive', label: 'Архив' },
  { page: 'profile', label: 'Профиль' },
  { page: 'help', label: 'Помощь', outOfScope: true },
];

export function isNavActive(current: AppPage, item: AppPage) {
  if (item === 'dashboard') return current === 'dashboard' || current === 'new-advance';
  return current === item;
}
