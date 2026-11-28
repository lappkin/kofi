import { AdvancesTable } from '@/components/AdvancesTable';
import { PageHeader } from '@/components/PageHeader';
import { Card } from '@/components/ui/Card';
import { usePrototype } from '@/state/PrototypeContext';

export function ArchivePage() {
  const { account } = usePrototype();

  return (
    <div className="mx-auto flex w-full max-w-[1312px] flex-col gap-7">
      <PageHeader title="Архив" subtitle="Закрытые соглашения. Операции в архиве недоступны." />
      <Card padding="px-6 pb-3 pt-5">
        <AdvancesTable
          heading="Закрытые соглашения"
          advances={account.archived}
          emptyLabel="В архиве пока нет соглашений"
        />
      </Card>
    </div>
  );
}
