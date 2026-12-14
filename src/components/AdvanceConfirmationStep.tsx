import successCheck from '@/assets/success-check-32.svg';
import { Button } from './ui/Button';
import { usePrototype } from '@/state/PrototypeContext';

/** Figma `52:26282` Advance Submission / Success — content card only (shell = layout). */
export function AdvanceConfirmationStep() {
  const { finishAdvanceConfirmation } = usePrototype();

  return (
    <div className="flex w-full flex-col items-center rounded-[20px] bg-white px-6 py-6">
      <div className="flex w-full max-w-[358px] flex-col items-center gap-4">
        <div className="flex items-center rounded-[24px] bg-[#2FC26E] p-4">
          <img src={successCheck} alt="" width={32} height={32} className="size-8 shrink-0" />
        </div>
        <h2 className="w-full text-center text-[20px] font-medium leading-normal text-black">
          Заявка на аванс отправлена
        </h2>
        <p className="w-full text-center text-[14px] font-normal leading-normal text-[#9D9D9C]">
          Мы рассмотрим вашу заявку и сообщим о решении в личном кабинете.
        </p>
      </div>
      <Button
        className="mt-6 !h-10 min-w-[128px] !rounded-[12px] !bg-[#D0D0D080] !px-4 !font-bold !text-black hover:!bg-[#D0D0D0] disabled:!cursor-not-allowed disabled:!opacity-50"
        onClick={finishAdvanceConfirmation}
      >
        Вернуться в личный кабинет
      </Button>
    </div>
  );
}
