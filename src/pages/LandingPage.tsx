import { useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Check, ChevronDown, Zap } from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { Button } from '@/components/ui/Button';
import { formatNumber, parseLooseNumber } from '@/lib/format';
import { usePrototype } from '@/state/PrototypeContext';
import heroCollage from '@/assets/landing/hero-collage.png';
import boltIcon from '@/assets/landing/bolt.svg';
import walletIcon from '@/assets/landing/wallet.svg';

const FAQ = [
  {
    q: 'Нужен ли залог или поручители?',
    a: 'Нет. Аванс выдаётся под будущие роялти на Zvonko Digital — без залога и поручителей.',
  },
  {
    q: 'Как быстро я получу деньги?',
    a: 'Решение — в течение одного рабочего дня. Договор подписывается онлайн, деньги поступают на счёт сразу после подписания.',
  },
  {
    q: 'Можно ли получить аванс, если мы не работаем со Zvonko Digital?',
    a: 'Да, заявку тоже рассмотрим — срок оценки сообщим индивидуально.',
  },
  {
    q: 'Как происходит погашение аванса?',
    a: 'Долг гасится сам из будущих доходов на Zvonko Digital — вы выбираете долю дохода на погашение.',
  },
  {
    q: 'Можно ли вернуть аванс досрочно?',
    a: 'Да. Досрочный возврат доступен без штрафов.',
  },
  {
    q: 'Что если доход в квартале окажется ниже ожидаемого?',
    a: 'Погашение гибкое: доля от фактического дохода. Персональный менеджер поможет скорректировать условия.',
  },
];

const NAV = [
  { id: 'how', label: 'Как это работает' },
  { id: 'for-whom', label: 'Кому подходит' },
  { id: 'terms', label: 'Условия' },
  { id: 'apply', label: 'Заявка' },
];

export function LandingPage({ mode }: { mode: 'manual' | 'zvonko' }) {
  const { setPage } = usePrototype();
  const zvonkoPrefill = mode === 'zvonko' ? '3 200 000' : '';
  const [company, setCompany] = useState(mode === 'zvonko' ? 'ООО «Звук и Свет»' : '');
  const [inn, setInn] = useState(mode === 'zvonko' ? '7701234567' : '');
  const [income, setIncome] = useState(zvonkoPrefill);
  const [share, setShare] = useState(100);
  const [desired, setDesired] = useState(mode === 'zvonko' ? 2_400_000 : 2_000_000);
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const incomeNum = parseLooseNumber(income) ?? 0;
  const maxAdvance = useMemo(() => {
    // Демо-оценка лимита лендинга (не продуктовая формула кабинета).
    const base = Math.round(incomeNum * (share / 100) * 1.25);
    return Math.max(0, Math.min(12_000_000, base));
  }, [incomeNum, share]);

  const cappedDesired = Math.min(desired, Math.max(maxAdvance, 10_000));

  function goAuth(target: 'login' | 'register' = 'login') {
    setPage(target);
  }

  function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!consent) return;
    setSubmitted(true);
    // Прототип: заявка с лендинга ведёт ко входу / кабинету.
    window.setTimeout(() => goAuth('register'), 600);
  }

  return (
    <div className="min-h-screen bg-[#F2F3F5] text-black">
      <header className="sticky top-0 z-30 flex h-24 items-center justify-between bg-[#F2F3F5]/95 px-14 backdrop-blur">
        <BrandMark />
        <nav className="hidden items-center gap-6 lg:flex">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              className="text-[16px] leading-6 text-black hover:text-[#2C1249]"
              onClick={() => scrollTo(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <Button
          className="!h-14 !min-h-[56px] !rounded-[16px] !px-6 text-[16px]"
          onClick={() => goAuth('login')}
        >
          Войти
        </Button>
      </header>

      <section className="relative flex flex-col gap-10 px-14 pb-16 pt-[72px] lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-[660px]">
          <span className="inline-flex rounded-full bg-[#FF6870] px-4 py-2 text-[16px] font-medium uppercase leading-6 text-white">
            Ваша скорая финансовая помощь
          </span>
          <h1 className="mt-3 text-[40px] font-semibold leading-[56px] sm:text-[48px]">
            Деньги на счёт лейбла — в течение одного дня
          </h1>
          <p className="mt-3 text-[20px] leading-6 text-[#9D9D9C]">
            Аванс под будущие роялти артистов. Без залога, без поручителей и без ожидания решения
            банка неделями — деньги поступают в течение одного рабочего дня, а возвращаются сами
            собой, из ваших будущих доходов.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Button
              className="!h-14 !min-h-[56px] !rounded-[16px] !px-6 text-[16px]"
              onClick={() => scrollTo('apply')}
            >
              Получить аванс
            </Button>
            <Button
              variant="secondary"
              className="!h-14 !min-h-[56px] !rounded-[16px] !px-6 text-[16px]"
              onClick={() => scrollTo('how')}
            >
              Как это работает
            </Button>
          </div>
          <div className="mt-12 flex flex-wrap items-start gap-8">
            <div className="flex gap-3">
              <span className="flex size-14 items-center justify-center rounded-[22px] bg-[#D0D0D0]/15">
                <img src={boltIcon} alt="" className="size-5" />
              </span>
              <div>
                <p className="text-[16px] leading-5 text-[#9D9D9C]">Деньги на счёт</p>
                <p className="text-[24px] font-medium leading-8">за 1 день</p>
              </div>
            </div>
            <div className="hidden h-14 w-px bg-[#9D9D9C]/15 sm:block" />
            <div className="flex gap-3">
              <span className="flex size-12 items-center justify-center rounded-[20px] bg-[#D0D0D0]/15">
                <img src={walletIcon} alt="" className="size-5" />
              </span>
              <div>
                <p className="text-[16px] leading-5 text-[#9D9D9C]">Комиссия в день</p>
                <p className="text-[24px] font-medium leading-8">0.07%</p>
              </div>
            </div>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-[774px] shrink-0 lg:mx-0">
          <img
            src={heroCollage}
            alt=""
            className="h-auto w-full object-contain"
            width={774}
            height={516}
          />
        </div>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-6 border-y border-[#9D9D9C]/15 px-14 py-10">
        <p className="max-w-[660px] text-[24px] font-semibold leading-8 text-black">
          Финансирование роялти вместе с технологическим партнёром
        </p>
        <div className="flex flex-wrap items-center gap-8">
          <div>
            <p className="text-[20px] font-semibold text-[#2C1249]">Ко-Фи</p>
            <p className="text-[14px] text-[#9D9D9C]">Финансовый партнёр</p>
          </div>
          <div className="h-16 w-px bg-[#9D9D9C]/15" />
          <div>
            <p className="text-[20px] font-semibold text-[#2C1249]">Zvonko Digital</p>
            <p className="text-[14px] text-[#9D9D9C]">Технологический партнёр</p>
          </div>
        </div>
      </section>

      <section id="how" className="scroll-mt-28 px-14 py-[72px]">
        <p className="text-[20px] font-medium uppercase leading-6 text-[#FF6870]">Как это работает</p>
        <h2 className="mt-2 text-[40px] font-semibold leading-[48px]">Четыре шага до денег на счёте</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[
            {
              t: 'Онлайн-заявка',
              d: 'Онлайн, без бумажной волокиты — форма ниже займёт пару минут',
            },
            {
              t: 'Оценка дохода',
              d: 'В течение одного рабочего дня — оцениваем реальный доход от роялти',
            },
            {
              t: 'Договор и перевод',
              d: 'Договор подписывается онлайн, аванс — на счёте сразу же',
            },
            {
              t: 'Автопогашение',
              d: 'Долг гасится сам, из будущих доходов на Zvonko Digital',
            },
          ].map((step) => (
            <div key={step.t} className="rounded-[24px] bg-white p-8 shadow-[0_4px_4px_rgba(0,0,0,0.04)]">
              <p className="text-[20px] font-semibold leading-8 text-[#2C1249]">{step.t}</p>
              <p className="mt-2 text-[16px] leading-6 text-[#9D9D9C]">{step.d}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[24px] bg-white px-8 py-8">
          <p className="text-[24px] font-medium leading-8 text-[#2C1249]">
            Готовы пройти эти четыре шага? Начните с заявки прямо сейчас
          </p>
          <Button className="!h-14 !rounded-[16px] !px-6" onClick={() => scrollTo('apply')}>
            Получить аванс
          </Button>
        </div>
      </section>

      <section id="for-whom" className="scroll-mt-28 bg-white px-14 py-[72px]">
        <p className="text-[20px] font-medium uppercase leading-6 text-[#FF6870]">Кому подходит</p>
        <h2 className="mt-2 text-[40px] font-semibold leading-[48px]">Для тех, кто зарабатывает на роялти</h2>
        <div className="mt-8 grid gap-10 lg:grid-cols-2">
          <ul className="space-y-6">
            {[
              ['Музыкальные лейблы', 'Финансирование каталога и текущих релизов'],
              ['Индивидуальные артисты и группы', 'Личный аванс под собственные роялти'],
              ['Агрегаторы, агенты, продюсеры', 'Оборотные средства под портфель артистов'],
            ].map(([title, desc]) => (
              <li key={title} className="border-b border-[#9D9D9C]/15 pb-6">
                <div className="flex gap-3">
                  <span className="mt-1 flex size-7 items-center justify-center">
                    <span className="size-3 rounded-full bg-[#FF6870]" />
                  </span>
                  <div>
                    <p className="text-[20px] font-medium leading-8">{title}</p>
                    <p className="text-[16px] leading-6 text-[#9D9D9C]">{desc}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="grid grid-cols-2 gap-4">
            {[
              'Запись в студии (альбом, EP, синглы)',
              'Выпуск винила, CD и других носителей',
              'Создание контента: клипы, блоги, рилсы',
              'Покупка новых каталогов',
              'Организация мероприятий и презентаций',
              'Реклама и продвижение артиста',
            ].map((item) => (
              <div key={item} className="rounded-[20px] bg-[#F2F3F5] p-8 text-[16px] leading-6 text-[#2C1249]">
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="terms" className="scroll-mt-28 px-14 py-[72px]">
        <p className="text-[20px] font-medium uppercase leading-6 text-[#FF6870]">Условия</p>
        <h2 className="mt-2 text-[40px] font-semibold leading-[48px]">Прозрачные параметры сделки</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            ['РАЗМЕР АВАНСА', 'До 12 000 000 ₽ — зависит от среднего квартального дохода'],
            ['СРОК ПОГАШЕНИЯ', 'От 3 до 12 месяцев'],
            ['КОМИССИЯ В ДЕНЬ', '0.07%'],
            ['ДОЛЯ ДОХОДА НА ПОГАШЕНИЕ', 'От 15% до 100%'],
            ['ДОСРОЧНЫЙ ВОЗВРАТ', 'Без штрафов — в любой момент'],
            ['РЕШЕНИЕ ПО ЗАЯВКЕ', 'В течение 1 рабочего дня'],
          ].map(([title, body]) => (
            <div key={title} className="rounded-[24px] bg-white p-8">
              <p className="text-[14px] font-medium uppercase tracking-wide text-[#9D9D9C]">{title}</p>
              <p className="mt-2 text-[18px] leading-7 text-[#2C1249]">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="apply" className="scroll-mt-28 px-14 py-[72px]">
        <p className="text-[20px] font-medium uppercase leading-6 text-[#FF6870]">Заявка</p>
        <h2 className="mt-2 text-[40px] font-semibold leading-[48px]">Получить аванс</h2>
        <p className="mt-2 max-w-3xl text-[20px] leading-6 text-[#9D9D9C]">
          Заполните форму — мы рассмотрим заявку и сообщим решение в течение одного рабочего дня
          {mode === 'zvonko' ? '. Доход предзаполнен по данным Zvonko Digital.' : '.'}
        </p>

        <div className="mt-8 flex flex-col gap-12 lg:flex-row">
          <div className="max-w-[480px] shrink-0">
            <p className="text-[20px] text-[#FF6870]">Кому подходит</p>
            <ul className="mt-4 space-y-4">
              {[
                'Без залога и поручителей — только доход от роялти на Zvonko Digital',
                'Решение — в течение 1 рабочего дня, договор подписывается онлайн',
                'Гибкое погашение — доля от дохода, без штрафов за досрочный возврат',
                'Не клиент Zvonko Digital? Заявку тоже рассмотрим — срок сообщим индивидуально',
              ].map((text) => (
                <li key={text} className="flex gap-2.5 text-[16px] leading-6 text-[#2C1249]">
                  <Check className="mt-0.5 size-5 shrink-0 text-[#FF6870]" strokeWidth={2} />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>

          <form
            onSubmit={onSubmit}
            className="w-full rounded-[24px] bg-white p-8 shadow-[0_4px_4px_rgba(0,0,0,0.04)]"
          >
            <div className="grid gap-6 md:grid-cols-2">
              <Field label="Наименование компании">
                <input
                  className={inputClass}
                  placeholder="Например, ООО «Лейбл»"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                />
              </Field>
              <Field label="ИНН компании">
                <input
                  className={inputClass}
                  placeholder="__________"
                  value={inn}
                  onChange={(e) => setInn(e.target.value)}
                />
              </Field>
            </div>

            <Field label="Средний квартальный доход за 4 предыдущих квартала, ₽" className="mt-6">
              <input
                className={inputClass}
                placeholder="Например, 3 000 000"
                value={income}
                onChange={(e) => setIncome(e.target.value)}
                readOnly={mode === 'zvonko'}
              />
              {mode === 'zvonko' && (
                <p className="mt-1.5 flex items-center gap-1 text-[13px] text-[#9D9D9C]">
                  <Zap className="size-3.5" /> Предзаполнено из Zvonko Digital
                </p>
              )}
            </Field>

            <Field label="Доля доходов в погашение" className="mt-6">
              <div className="flex items-center gap-8">
                <input
                  type="range"
                  min={15}
                  max={100}
                  value={share}
                  onChange={(e) => setShare(Number(e.target.value))}
                  className="h-2 w-full accent-[#FF6870]"
                />
                <span className="min-w-[4rem] text-[24px] font-semibold text-[#FF6870]">{share}%</span>
              </div>
              <p className="mt-2 text-[14px] leading-[18px] text-[#9D9D9C]">
                От 15% до 100% — чем выше доля, тем быстрее закрывается аванс
              </p>
            </Field>

            <div className="mt-6 rounded-[24px] bg-[#F6F1FB] p-8">
              <p className="text-[24px] font-medium leading-8 text-[#2C1249]">
                Максимальная сумма аванса на год
              </p>
              <p className="mt-2 text-[40px] font-bold leading-[56px] text-[#FF6870]">
                {formatNumber(maxAdvance)} ₽
              </p>
            </div>

            <Field label="Желаемая сумма аванса" className="mt-6">
              <div className="flex items-center gap-8">
                <input
                  type="range"
                  min={10_000}
                  max={Math.max(maxAdvance, 10_000)}
                  step={10_000}
                  value={cappedDesired}
                  onChange={(e) => setDesired(Number(e.target.value))}
                  className="h-2 w-full accent-[#FF6870]"
                />
                <span className="min-w-[8rem] text-[24px] font-semibold text-[#FF6870]">
                  {formatNumber(cappedDesired)} ₽
                </span>
              </div>
            </Field>

            <div className="mt-10 grid gap-6 md:grid-cols-2">
              <Field label="Телефон">
                <input
                  className={inputClass}
                  placeholder="+7"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </Field>
              <Field label="Email">
                <input
                  className={inputClass}
                  placeholder="Например, royalty@cofi.ru"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </Field>
            </div>

            <label className="mt-6 flex gap-2 text-[16px] leading-6">
              <input
                type="checkbox"
                className="mt-1 size-5 rounded-[6px] border border-[#D0D0D0]"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              <span>
                Даю согласие на обработку персональных данных для рассмотрения заявки и на проверку
                указанных данных, включая доход и иные сведения на Zvonko Digital
              </span>
            </label>

            <Button
              type="submit"
              className="mt-8 !h-14 !rounded-[16px] !px-6 text-[16px]"
              disabled={!consent}
            >
              {submitted ? 'Отправляем…' : 'Отправить заявку'}
            </Button>
          </form>
        </div>
      </section>

      <section className="px-14 py-[72px]">
        <p className="text-[20px] font-medium uppercase leading-6 text-[#FF6870]">Вопросы</p>
        <h2 className="mt-2 text-[40px] font-semibold leading-[48px]">Частые вопросы</h2>
        <div className="mt-8 divide-y divide-[#9D9D9C]/20 border-y border-[#9D9D9C]/20">
          {FAQ.map((item, index) => {
            const open = openFaq === index;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-4 py-6 text-left"
                  onClick={() => setOpenFaq(open ? null : index)}
                  aria-expanded={open}
                >
                  <span className="text-[20px] leading-8">{item.q}</span>
                  <ChevronDown
                    className={`size-5 shrink-0 text-[#9D9D9C] transition-transform ${open ? 'rotate-180' : ''}`}
                  />
                </button>
                {open && <p className="pb-6 text-[16px] leading-6 text-[#9D9D9C]">{item.a}</p>}
              </div>
            );
          })}
        </div>
      </section>

      <section className="px-14 py-16 text-center">
        <h2 className="mx-auto max-w-[848px] text-[40px] font-semibold leading-[56px]">
          Готовы получить финансирование за один день?
        </h2>
        <p className="mt-5 text-[20px] text-[#9D9D9C]">
          Оформите заявку — это займёт пару минут
        </p>
        <Button
          className="mt-8 !h-14 !rounded-[16px] !px-6 text-[16px]"
          onClick={() => scrollTo('apply')}
        >
          Получить аванс
        </Button>
      </section>

      <footer className="border-t border-[#9D9D9C]/15 px-14 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <BrandMark />
          <div className="text-right">
            <p className="text-[16px] font-medium text-[#2C1249]">Zvonko Digital</p>
            <p className="text-[14px] text-[#9D9D9C]">Технологический партнёр</p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap justify-between gap-2 border-t border-[#9D9D9C]/15 pt-5 text-[14px] text-[#9D9D9C]">
          <p>© Ко-Фи Кредо. Демо-прототип личного кабинета</p>
          <button type="button" className="underline" onClick={() => goAuth('login')}>
            Перейти ко входу
          </button>
        </div>
      </footer>
    </div>
  );
}

const inputClass =
  'h-14 w-full rounded-[16px] border border-[#D0D0D0] bg-white px-3 text-[16px] outline-none placeholder:text-[#9D9D9C] focus:border-[#2C1249]';

function Field({
  label,
  children,
  className = '',
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`flex flex-col gap-2 ${className}`.trim()}>
      <span className="text-[16px] font-semibold leading-6">{label}</span>
      {children}
    </label>
  );
}
