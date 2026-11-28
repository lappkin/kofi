import { PageHeader } from '@/components/PageHeader';
import { Card } from '@/components/ui/Card';

export function HelpPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1312px] flex-col gap-7">
      <PageHeader
        title="Помощь"
        subtitle="Как работает аванс под будущие стриминговые доходы — кратко для прототипа."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="text-[20px] font-semibold">Что такое аванс</h2>
          <p className="mt-3 text-[14px] leading-5 text-muted">
            Ко-Фи Кредо предоставляет аванс под будущие стриминговые доходы. Погашение идёт автоматически из
            поступлений, а не фиксированными платежами.
          </p>
        </Card>
        <Card>
          <h2 className="text-[20px] font-semibold">Доля доходов</h2>
          <p className="mt-3 text-[14px] leading-5 text-muted">
            Вы выбираете, какую часть доходов направлять на погашение. Оставшаяся доля продолжает поступать
            вам. Срок и комиссия зависят от фактических поступлений и не гарантируются заранее.
          </p>
        </Card>
        <Card>
          <h2 className="text-[20px] font-semibold">Написать нам</h2>
          <p className="mt-3 text-[14px] leading-5 text-muted">
            Это прототип без реальной поддержки. Сообщения не отправляются. Для демонстрации используйте
            переключатель сценариев внизу экрана.
          </p>
        </Card>
        <Card>
          <h2 className="text-[20px] font-semibold">Прототип расчёта</h2>
          <p className="mt-3 text-[14px] leading-5 text-muted">
            Максимальная сумма аванса в калькуляторе считается по иллюстративной формуле и требует
            бизнес-валидации. Это не правило Ко-Фи Кредо.
          </p>
        </Card>
      </div>
    </div>
  );
}
