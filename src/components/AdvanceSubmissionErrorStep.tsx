import { X } from 'lucide-react';
import { Button } from './ui/Button';
import { usePrototype } from '@/state/PrototypeContext';

export function AdvanceSubmissionErrorStep() {
  const { leaveAdvanceFlow, retryAdvanceSubmission } = usePrototype();

  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center rounded-[20px] bg-white px-6 py-10 text-center">
      <div className="flex size-16 items-center justify-center rounded-[24px] bg-[#F53C14] text-white">
        <X className="size-8" strokeWidth={2.25} aria-hidden />
      </div>
      <h2 className="mt-4 text-[20px] font-medium leading-7 text-black">
        Не удалось отправить заявку
      </h2>
      <p className="mt-2 max-w-[420px] text-[14px] leading-5 text-[#9D9D9C]">
        Произошла техническая ошибка. Попробуйте отправить заявку ещё раз
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button className="h-10 min-w-[128px] rounded-[12px]" onClick={retryAdvanceSubmission}>
          Попробовать ещё раз
        </Button>
        <Button
          variant="secondary"
          className="h-10 min-w-[128px] rounded-[12px]"
          onClick={leaveAdvanceFlow}
        >
          Вернуться в личный кабинет
        </Button>
      </div>
    </div>
  );
}
