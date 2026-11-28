import { AssetIcon } from './AssetIcon';
import { icons } from './icons';

export function StatusBadge({ status }: { status: 'active' | 'archived' }) {
  if (status === 'archived') {
    return (
      <span className="inline-flex h-[26px] items-center gap-1.5 rounded-full bg-bg px-2.5 text-[14px] font-medium text-muted">
        <span className="size-1.5 rounded-full bg-muted" />
        Закрыт
      </span>
    );
  }

  return (
    <span className="inline-flex h-[26px] w-[85px] items-center justify-center gap-1.5 rounded-full bg-greentint text-[14px] font-medium text-greentext">
      <AssetIcon src={icons.statusDot} alt="" />
      Активен
    </span>
  );
}
