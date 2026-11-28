import { AdvancesTable } from '@/components/AdvancesTable';
import { PageHeader } from '@/components/PageHeader';
import { Card } from '@/components/ui/Card';
import { usePrototype } from '@/state/PrototypeContext';

export function AdvancesPage() {
  const { account } = usePrototype();

  return (
    <div className="mx-auto flex w-full max-w-[1312px] flex-col gap-7">
      <PageHeader title="Мои авансы" subtitle="Все действующие соглашения в одном списке." />
      <Card padding="px-6 pb-3 pt-5">
        <AdvancesTable advances={account.advances} />
      </Card>
    </div>
  );
}
