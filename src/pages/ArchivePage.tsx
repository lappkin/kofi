import archiveBriefcase from '@/assets/archive-briefcase-32.svg';
import { AdvancesTable } from '@/components/AdvancesTable';
import { Button } from '@/components/ui/Button';
import { archiveTableRows } from '@/lib/status';
import { usePrototype } from '@/state/PrototypeContext';

/** Figma `35:18617` Archive / Empty — secondary CTA `#D0D0D080`. */
export function ArchivePage() {
  const { account, setPage } = usePrototype();
  const rows = archiveTableRows(account);
  const isEmpty = rows.length === 0;

  return (
    <div className="mx-auto flex w-full max-w-[1090px] flex-col gap-[34px]">
      <header className="flex flex-col gap-[6px]">
        <h1 className="text-[28px] font-medium leading-[33.5px] tracking-[-0.56px] text-black">
          Архив авансов
        </h1>
        <p className="text-[14px] font-normal leading-normal text-[#9D9D9C]">
          {isEmpty
            ? 'Полностью погашенные авансы'
            : 'История завершённых авансов и заявок'}
        </p>
      </header>

      {isEmpty ? (
        <section className="flex w-full flex-col items-center gap-6 rounded-[20px] bg-white px-6 py-6">
          <div className="flex w-full max-w-[358px] flex-col items-center gap-4">
            <div className="flex items-center rounded-[24px] bg-[#D0D0D04D] p-4">
              <img
                src={archiveBriefcase}
                alt=""
                width={32}
                height={32}
                className="size-8 shrink-0"
              />
            </div>
            <div className="flex w-full flex-col gap-2 text-center">
              <p className="text-[20px] font-medium leading-normal text-black">
                Архив пока пуст
              </p>
              <p className="text-[14px] font-normal leading-normal text-[#9D9D9C]">
                Здесь будут отображаться погашенные авансы и отклонённые заявки.
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="secondary"
            className="!h-10 min-h-10 min-w-[128px] !rounded-[12px] !border-0 !bg-[#D0D0D080] !px-4 !font-bold !leading-5 !text-black hover:!bg-[#D0D0D0]"
            onClick={() => setPage('dashboard')}
          >
            Перейти к активным авансам
          </Button>
        </section>
      ) : (
        <section className="overflow-hidden rounded-[24px] bg-white p-6 shadow-[0px_4px_24px_0px_#0000000f]">
          <AdvancesTable rows={rows} heading="" variant="archive" />
        </section>
      )}
    </div>
  );
}
