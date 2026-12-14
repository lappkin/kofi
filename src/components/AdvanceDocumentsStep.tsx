import { Loader2 } from 'lucide-react';
import { AssetIcon } from './AssetIcon';
import { Button } from './ui/Button';
import { icons } from './icons';
import { DOCUMENT_LAYOUTS } from '@/lib/documentLayouts';
import { usePrototype, type DocSlotState } from '@/state/PrototypeContext';
import type { DocSlotId } from '@/lib/documentLayouts';

function formatFileSize(bytes?: number): string {
  if (bytes == null || !Number.isFinite(bytes) || bytes <= 0) return '';
  const mb = bytes / (1024 * 1024);
  if (mb >= 0.1) return `${mb.toFixed(1).replace('.', ',')} МБ`;
  const kb = Math.max(1, Math.round(bytes / 1024));
  return `${kb} КБ`;
}

export function AdvanceDocumentsStep() {
  const {
    documentLayout,
    docSlots,
    simulateDocumentUpload,
    clearDocumentSlot,
    continueFromDocuments,
    documentsError,
  } = usePrototype();

  const persons = DOCUMENT_LAYOUTS[documentLayout];
  const requiredIds = persons.flatMap((p) => p.sections.flatMap((s) => s.slots.map((sl) => sl.id)));
  const canContinue = requiredIds.every((id) => docSlots[id]?.status === 'uploaded');

  return (
    <div className="rounded-[16px] border border-[#E5E6E9] bg-white p-6">
      <div className="flex flex-col gap-8">
        {persons.map((person) => (
          <div key={person.name} className="flex flex-col gap-5">
            <div className="flex items-center justify-between rounded-[12px] bg-[#F8F9FA] p-4">
              <div className="flex min-w-0 flex-col gap-1">
                <p className="text-[20px] font-semibold leading-7 text-[#202124]">{person.name}</p>
                <p className="text-[14px] leading-5 text-[#5C606A]">{person.meta}</p>
              </div>
            </div>

            {person.sections.map((section) => (
              <div key={`${person.name}-${section.title}`} className="rounded-[20px] bg-white p-5">
                <div className="flex flex-col gap-2">
                  <h2 className="text-[18px] font-semibold leading-6 text-[#202124]">
                    {section.title}
                  </h2>
                  <p className="text-[14px] leading-5 text-[#5C606A]">
                    Загрузите сканы или фото без бликов и посторонних предметов
                  </p>
                  <p className="text-[13px] leading-[18px] text-[#5C606A]">
                    Формат файла — JPG, JPEG, PNG, PDF. Размер не более 10 МБ
                  </p>
                </div>

                <div className="mt-4 flex flex-col gap-3">
                  {section.slots.map((slot) => (
                    <UploadSlot
                      key={slot.id}
                      title={slot.title}
                      state={docSlots[slot.id] ?? { status: 'empty' }}
                      onUpload={(file) => void simulateDocumentUpload(slot.id, file)}
                      onClear={() => clearDocumentSlot(slot.id)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ))}

        {documentsError && (
          <p className="text-[14px] text-[#F53C14]" role="alert">
            {documentsError}
          </p>
        )}

        <Button
          className="h-10 min-h-10 w-fit rounded-[12px] bg-[#2C1249] px-4 text-[14px] font-medium leading-5 hover:bg-[#24103c]"
          disabled={!canContinue}
          onClick={continueFromDocuments}
        >
          Продолжить
        </Button>
      </div>
    </div>
  );
}

function UploadSlot({
  title,
  state,
  onUpload,
  onClear,
}: {
  title: string;
  state: DocSlotState;
  onUpload: (file: File | null) => void;
  onClear: () => void;
}) {
  const isEmpty = state.status === 'empty';
  const borderClass =
    state.status === 'error'
      ? 'border-solid border-[#F53C14]'
      : isEmpty
        ? 'border-dashed border-[#9D9D9C]'
        : 'border-solid border-[#9D9D9C]';

  return (
    <div className={`rounded-[16px] border bg-white ${isEmpty ? 'p-4' : 'p-6'} ${borderClass}`}>
      {isEmpty ? (
        <div className="flex flex-col items-start">
          <p className="text-[16px] font-medium leading-6 text-[#202124]">{title}</p>
          <FilePickButton label="Загрузить" onPick={onUpload} className="mt-3" />
        </div>
      ) : (
        <div className="flex flex-col items-start">
          <p className="text-[16px] font-medium leading-6 text-[#202124]">{title}</p>
          <p className="mt-1 text-[14px] leading-5 text-[#9D9D9C]">
            {state.status === 'uploading' && 'Загрузка файла'}
            {state.status === 'uploaded' && 'Файл загружен'}
            {state.status === 'error' &&
              (state.statusLabel ??
                'Не удалось загрузить файл. Проверьте формат и размер, затем попробуйте снова.')}
          </p>

          <div className="mt-3 w-full border-b border-[#9D9D9C]/26 py-2">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-start gap-3">
                {state.status === 'uploading' ? (
                  <Loader2
                    className="mt-0.5 size-6 shrink-0 animate-spin text-[#9D9D9C]"
                    strokeWidth={1.75}
                    aria-hidden
                  />
                ) : state.status === 'error' ? (
                  <span
                    className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-[#F53C14]/15 text-[14px] font-semibold text-[#F53C14]"
                    aria-hidden
                  >
                    !
                  </span>
                ) : (
                  <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center" aria-hidden>
                    <AssetIcon src={icons.file24} alt="" />
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate text-[16px] leading-6 text-black">
                    {state.fileName ?? 'файл'}
                  </p>
                  {state.fileSize != null && (
                    <p className="text-[13px] leading-4 text-[#9D9D9C]">
                      {formatFileSize(state.fileSize)}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                {state.status === 'uploading' && (
                  <span className="text-[14px] leading-5 text-[#9D9D9C]">
                    {state.progressPercent ?? 0}%
                  </span>
                )}
                {(state.status === 'uploaded' || state.status === 'error') && (
                  <button
                    type="button"
                    className="inline-flex size-6 items-center justify-center"
                    aria-label="Превью файла"
                    onClick={() => {}}
                  >
                    <AssetIcon src={icons.image20} alt="" />
                  </button>
                )}
                <button
                  type="button"
                  className="inline-flex size-6 items-center justify-center"
                  aria-label="Удалить файл"
                  onClick={onClear}
                >
                  <AssetIcon src={icons.xMark20} alt="" />
                </button>
              </div>
            </div>
          </div>

          {state.status === 'error' && (
            <p className="mt-3 text-[14px] leading-5 text-[#F53C14]">
              {state.errorMessage ?? 'Не удалось загрузить файл. Попробуйте ещё раз.'}
            </p>
          )}

          {(state.status === 'uploaded' || state.status === 'error') && (
            <FilePickButton
              label={state.status === 'error' ? 'Загрузить повторно' : 'Заменить'}
              onPick={onUpload}
              className="mt-4"
            />
          )}
        </div>
      )}
    </div>
  );
}

function FilePickButton({
  label,
  onPick,
  className = '',
}: {
  label: string;
  onPick: (file: File | null) => void;
  className?: string;
}) {
  return (
    <label className={`inline-flex cursor-pointer ${className}`.trim()}>
      <input
        type="file"
        accept=".jpg,.jpeg,.png,.pdf,.gif,.bmp,.doc,.docx,.txt,image/*,application/pdf,application/msword,text/plain"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0] ?? null;
          e.target.value = '';
          onPick(file);
        }}
      />
      <span className="inline-flex h-10 min-w-[128px] items-center justify-center gap-0.5 rounded-[12px] bg-[#D0D0D0]/50 px-4 text-[14px] font-semibold leading-5 text-black">
        <AssetIcon src={icons.paperclip} alt="" />
        <span className="px-1">{label}</span>
      </span>
    </label>
  );
}

// re-export for tests/consumers that imported DocSlotId from step historically
export type { DocSlotId };
