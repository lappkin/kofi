# PROTOTYPE_PLAN — Ко-Фи Кредо (актуальный)

Источник дизайна и сценариев: Figma Page 1 [`iZLAyIb9M2YtjcgethHNvn`](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=0-1).  
Карта экранов: `FIGMA_SCREEN_MAP.md`. Разрывы: `FIGMA_SYNC_PLAN.md`.  
Архив старого плана: `PROTOTYPE_PLAN_LEGACY.md` (не источник дизайна).

**Архитектура (сохранять):** `PrototypeContext`, `mockData` / `account`, `financialCalculations`, `VerticalLayout` / auth shell, `Advance*`, `BankDetailsForm`, `StatusBadge`, `AdvancesTable`, hash-роутинг.

**Статусы задач:** `not started` | `partial` | `done` — по аудиту vs Figma, не по legacy-плану.

**Вне scope:** Page 2–3; `Кредо / File Upload (legacy)` (`32:4526`).

---

## Синхронизация дизайн-системы

### DS-1 · Базовые токены и shell
- **Необходимые изменения:** цвета/типографика Rubik, фон `#F2F3F5`, sidebar 270, header 72, радиусы кнопок/карточек по DS.
- **Figma:** [Кредо · Компоненты](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=70-9769) `70:9769`; Header `108:14963`; Sidebar `46:6102` / LeftMenu `46:6143`.
- **Reuse:** `VerticalLayout`, `BrandMark`, `index.css` / Tailwind tokens.
- **Критерии:** shell совпадает со скриншотами Dashboard/Auth при 1440×1024.
- **Статус:** `done` (токены; Header; LeftMenu `46:6143` visual QA — vault/file/user icons, 32px icon container, active bar, manager `#EDE8F5` + user-24, phone underline; pixel re-QA экранов — в E/L)

### DS-2 · Informer
- **Необходимые изменения:** вынести компонент Informer (warning bg, Warning icon, title 18, step, CTA снизу).
- **Figma:** [Informer](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=166-17298) `166:17298`.
- **Reuse:** `Button`; заменить inline-блок в `DashboardPage`.
- **Критерии:** pixel-match с Informer + Incomplete Documents dashboard.
- **Статус:** `done` (`Informer.tsx` + `warning-24.svg`; подключён в `DashboardPage`)

### DS-3 · Status badges & limit card
- **Необходимые изменения:** бейджи и варианты «Доступный лимит» (Preliminary / Exhausted / Incomplete / Partially Available / First Approved / Rejected).
- **Figma:** Status instances в `93:12386`; лимит `25:13206`.
- **Reuse:** `StatusBadge`, блок лимита в `DashboardPage`.
- **Критерии:** все dashboard-состояния лимита из §02 map.
- **Статус:** `partial` (бейджи по DS strip `93:12386`; варианты карточки лимита — в E-02)

### DS-4 · Stepper, File Upload (актуальный), Bank Account Card
- **Необходимые изменения:** Stepper ActiveStep 1–3; File Upload states Empty→Verified/Rejected (**не** legacy); Bank Account Card Primary Yes/No.
- **Figma:** Stepper `20:3072`; File Upload `37:7736`; Bank Card `122:14618`.
- **Reuse:** `AdvanceStepper`, `AdvanceDocumentsStep`, карточки в `ProfilePage` / `AdvanceBankStep`.
- **Критерии:** состояния upload/modal card как в DS.
- **Статус:** `partial` (Stepper токены synced; File Upload / Bank Card — без новых сценариев в этом этапе)

### DS-5 · Итоговые условия / слайдеры / progress share
- **Необходимые изменения:** summary Invalid / Calculating / Error; progress 50-50 / 100-0.
- **Figma:** `100:13380`, `152:17015`, `161:16944`.
- **Reuse:** `AdvanceSummary`, `RevenueDistribution`, `RangeSlider`, `AdvanceCalculator`.
- **Критерии:** совпадение с First Advance frames §03.
- **Статус:** `partial` (Slider thumb 20 / brand track; Progress 50-50 brand+green, 100-0 green; summary states — E-03; RangeSlider custom track/thumb: drag без transition, track click / controlled value — 180ms ease-out; amount/share без skeleton flicker)

---

## Синхронизация общего layout

### L-1 · Authenticated shell
- **Необходимые изменения:** нав только ЛК / Архив / Профиль (+ менеджер); header person/company.
- **Figma:** любой dashboard frame, напр. [Default](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=12-11094) `12:11094`.
- **Reuse:** `VerticalLayout` (уже близко; убрать лишнее из `nav.ts` если конфликтует с макетом).
- **Критерии:** нав и header = макет.
- **Статус:** `partial` → Header `49:7641` visual QA (2026-12-12): Figma SVG user/chevron/exit, `bg-white`, divider+8px+logout spacing; re-QA shell screens remaining

### L-2 · Auth shell
- **Необходимые изменения:** карточка входа/регистрации, фон, логотип.
- **Figma:** [Login / Default](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=17-2938) `17:2938`.
- **Reuse:** `AuthShell`, `TextField`, `PasswordField`, `Button`.
- **Критерии:** Login Default визуально закрыт (legacy QA отмечал done — перепроверить).
- **Статус:** `partial` → цель `done` после re-QA (2026-12-12: логотип `17:2939` 118×47.552 synced SVG + gap 86.45px над карточкой)

### L-3 · Application wizard layout
- **Необходимые изменения:** title/subtitle, stepper, 2-колонки (условия | итоговые).
- **Figma:** [Выбор суммы](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=157-59637) `157:59637`.
- **Reuse:** `NewAdvancePage`, `AdvanceCalculator`, `AdvanceSummary`.
- **Критерии:** match First Advance + Repeat Advance frames.
- **Статус:** `partial`

---

## Обновление существующих экранов

### E-01 · Login / Registration
- **Необходимые изменения:** все error/loading/server/invalid-link состояния; тексты макета.
- **Figma:** секция [01](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=107-19214) `107:19214` (frames `17:2938`, `10:9827`, `78:*`, `79:*`).
- **Reuse:** `LoginPage`, `RegisterPage`, `authValidation`, `PrototypeContext` auth.
- **Критерии:** каждый frame §01 воспроизводим демо-сценарием.
- **Статус:** `partial` (Login: spinner loading, server error `server@error.test` + copy Figma; Register: server error пароль `ServerErr1`, invalid link `#/register-invalid`; pixel re-QA остаётся)

### E-02 · Dashboard
- **Необходимые изменения:** layout лимита/таблицы; Informer (DS-2); состояния Pending/Approved/Rejected/Exhausted/Incomplete Docs|Bank; dismiss Informer Closed.
- **Figma:** [02](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=107-19215) — `12:11094`, `83:11996`, `84:12174`, `85:12957`, `185:17509`, `82:11843`, `166:17299`, `166:17447`.
- **Reuse:** `DashboardPage`, `AdvancesTable`, `Currency`, scenarios в `PrototypeControls`.
- **Критерии:** скриншотный QA всех 8 frames §02.
- **Статус:** `partial` (Default/`12:11094` via scenario **Все статусы**: no Informer, table rows + limit 5 670 000/8 100 000 synced 2026-12-13; Exhausted `82:11843` visual sync; **first-approved** `84:12174`: progress bar restored + table rate/share; **needs-documents** `166:17299`: progress + badge «Одобрена» + docs Informer; Pending/Rejected/Incomplete Bank — wired; **badge labels** aligned to Figma 7-set (rejected→«Отказ», needs_*→«Одобрена» UI); full §02 pixel QA остаётся)

### E-03 · First advance calculator
- **Необходимые изменения:** UI «Выбор суммы»; Fast/Balanced ± Deferral; validation empty/min/max; calculating/error; tooltip срока.
- **Figma:** [03](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=107-19216); key `157:59637`, `49:7637`, `49:7505`, `152:17578`, `152:17863`, `97:*`, `94:38240`, `94:38722`, `86:12781`; tooltip `440:17335`.
- **Reuse:** `AdvanceCalculator`, `financialCalculations`; empty/min/max + calc error in-flow (сумма 111 111).
- **Критерии:** визуал + интеракции §03.
- **Статус:** `partial`
- **Прогресс:** Fast Repayment `49:7637` visual (2026-12-13): split Условия/Способ cards `rounded-[16px]`; summary без `~`/+/− перед суммами, без Info tooltips; «На ваш р/счет» + green 100%; «Шаблон договора» file/download icons; disclaimer «итоговые проценты»; stepper «Загрузка документов» when no issued advances; amount field 240×48 kept. Remaining: Balanced/Deferral/validation frames, pixel polish.

### E-04 · Repeat advance + success
- **Необходимые изменения:** упрощённый поток без лишнего first-stepper UI; success screen.
- **Figma:** `43:24471`, `52:26282`.
- **Reuse:** `isSubsequentAdvanceFlow`, `AdvanceConfirmationStep`.
- **Критерии:** match Repeat + Success.
- **Статус:** `partial`

### E-05 · Documents step
- **Необходимые изменения:** IE RF empty/uploading/error/format; подключить Foreign/LE layouts; Document Person.
- **Figma:** [05](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=107-19218) `17:3305`, `29:15522`, `29:15925`, `94:37667`, `35:17274`, `29:16402`, `35:17621`.
- **Reuse:** `AdvanceDocumentsStep`, `PrototypeContext` docSlots.
- **Критерии:** все 7 frames §05 (или явный defer Q по LE/Foreign — но не выкидывать из плана).
- **Статус:** `partial`

### E-06 · Bank details step + modals
- **Необходимые изменения:** Default page; Add/Edit modal full state machine (Autocomplete, Saving, Validation, Loading, Bank Not Found, DaData Error, Save Error).
- **Figma:** [06](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=107-19219); esp. [Bank Not Found](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=133-19612) `133:19612`.
- **Reuse:** `AdvanceBankStep`, `BankDetailsForm`, `bankDirectory` (демо DaData UX).
- **Критерии:** все modal states §06 демо-воспроизводимы.
- **Статус:** `partial`

### E-07 · Advance card
- **Необходимые изменения:** расширить статусы (Pending / Active / Overdue / Repaid / Rejected); conditions + history + docs + CTA.
- **Figma:** [07](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=107-19220) `66:8651`, `66:8921`, `66:9271`, `66:9615`, `66:9946`.
- **Reuse:** `AdvanceDetailView`, `lib/advanceDetail`, `status.ts` (расширить модель).
- **Критерии:** 5 карточек §07.
- **Статус:** `partial` (`overdue` first-class + баннер; repaid≈archived; **status badges** §07/`12:11094` labels exact: На рассмотрении / Одобрена / Ожидает подписания / Действующий / Просрочен / Погашен / Отказ; PrototypeControls application chips = APPLICATION_CARD_STATUSES only; pixel QA Overdue остаётся)

### E-08 · Early repayment
- **Необходимые изменения:** Default / Copied / **Loading** / Error; layout реквизитов.
- **Figma:** [08](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=115-12580) `115:12581`…`115:13614`.
- **Reuse:** `EarlyRepaymentView`, `applyDemoFullRepayment`.
- **Критерии:** 4 frames §08.
- **Статус:** `partial` (QA-02: loading/error/full-repay через PrototypeControls; visual parity Default/Copied/Error — re-QA)

### E-09 · Archive
- **Необходимые изменения:** Empty / Populated visual parity.
- **Figma:** `35:18617`, `35:19264`.
- **Reuse:** `ArchivePage`, `AdvancesTable`.
- **Критерии:** 2 frames.
- **Статус:** `done` (2026-12-13 visual QA Empty `35:18617` / Populated `35:19264`; detail repaid — §07 `66:9615`, click-through ok)

### E-10 · Profile
- **Необходимые изменения:** 4 состояния документов; bank empty/populated; modals; success/error/loading/primary feedback.
- **Figma:** [10](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=107-19222) frames `60:*`, `94:37044`, `120:*`.
- **Reuse:** `ProfilePage`, `BankDetailsForm`.
- **Критерии:** все frames §10.
- **Статус:** `partial`

---

## Реализация отсутствующих экранов

### M-1 · Landing
- **Необходимые изменения:** маршруты/страницы Manual Income и Zvonko Income (или осознанный out-of-scope после ответа на Q1 sync plan — до ответа **в плане остаются**).
- **Figma:** `41:22641`, `41:22139` · секция `107:19223`.
- **Reuse:** калькуляторные примитивы при возможности; иначе отдельные marketing sections + CTA → auth.
- **Критерии:** оба landing frames; переход в auth/cabinet по макету.
- **Статус:** `partial` (`#/landing`, `#/landing-zvonko`; hero+форма+FAQ+CTA → auth; pixel QA длинных секций — позже)

### M-2 · Auth states without UI
- **Необходимые изменения:** Server Error / Invalid Registration Link screens (если не покрыты E-01).
- **Figma:** `78:10614`, `79:10845`, …
- **Reuse:** auth pages.
- **Критерии:** frames воспроизводимы.
- **Статус:** `done` (Login/Register server error + `#/register-invalid`; covered under E-01)

### M-3 · Document variants LE / Foreign
- **Необходимые изменения:** отдельные layouts (не только паспорт РФ ИП).
- **Figma:** `35:17274`, `29:16402`, `35:17621`.
- **Reuse:** Document Person/Section/Card из DS; `AdvanceDocumentsStep`.
- **Критерии:** 3 frames.
- **Статус:** `partial` (layouts `ie-foreign` / `le-ru` / `le-foreign`; switcher on AdvanceDocumentsStep step 2, not global panel; pixel re-QA)

### M-4 · Advance Overdue (and status model)
- **Необходимые изменения:** статус + экран карточки; демо-сценарий.
- **Figma:** `66:9271`.
- **Reuse:** `AdvanceDetailView`, `mockData`.
- **Критерии:** match Overdue frame.
- **Статус:** `partial` (статус `overdue`, сценарий, баннер, status helpers/tests; pixel QA остаётся)

---

## Обновление демонстрационных данных

### D-1 · Персонаж и лимиты макета Default
- **Необходимые изменения:** клиент как в Figma (ИП Соколов А.В. / цифры Default: available **5 670 000**, total **8 100 000**, аванс **2 430 000** и пр. по `12:11094`). Убрать расхождение `218 875` / полный лимит в одном авансе.
- **Figma:** `12:11094`; profile `60:6717`.
- **Reuse:** `mockData.ts`, `createInitialAccount`, scenarios.
- **Критерии:** localhost Default ≈ Figma Default (числа, ФИО, юрлицо).
- **Статус:** `partial` (цифры Default: available 5 670 000 / аванс 2 430 000 — done; ФИО в ряде фреймов Константинопольский / ООО — оставлено; Соколов vs Константинопольский — open Q)

### D-2 · Сценарии панели под Page 1
- **Необходимые изменения:** scenarios для Pending / Approved / Rejected / Informer Closed / Incomplete Docs|Bank / Exhausted / Overdue / docs variants / bank modal errors.
- **Figma:** §02–§10 map.
- **Reuse:** `PrototypeScenario`, `PrototypeControls`, `accountForScenario`.
- **Критерии:** каждый актуальный frame достижим без ручного хака.
- **Статус:** `partial` (+ контекстная панель; QA-05 calc chips + advances empty/filled; QA-06 Default/`12:11094`; QA-10 sidebar panel; docs format / LE in-flow — ещё нет)

### D-3 · Bank directory / DaData demo
- **Необходимые изменения:** демо-ответы: found / not found / error / loading.
- **Figma:** modal states §06.
- **Reuse:** `bankDirectory.ts`, `BankDetailsForm`.
- **Критерии:** Bank Not Found и DaData Error показывают макетный UI.
- **Статус:** `done` (БИК `000000000` / `999999999`; loading 450ms; Save Error `…0000`; подсказка в demo panel)

---

## Актуализация пользовательских сценариев

### U-1 · First application lifecycle
- **Необходимые изменения:** условия → документы → реквизиты → success/error; ЛК pending/approved/rejected; resume incomplete.
- **Figma:** §03–§06 + dashboard incomplete/pending.
- **Reuse:** wizard в `PrototypeContext` / `NewAdvancePage`.
- **Критерии:** end-to-end без тостов «out of scope» на ключевых CTA.
- **Статус:** `partial`

### U-2 · Repeat application
- **Необходимые изменения:** без повторных документов (как Page 1 §04); success.
- **Figma:** `43:24471`, `52:26282`.
- **Reuse:** subsequent flow.
- **Критерии:** сценарий = макет (уточнить Fast/Deferral — Q4).
- **Статус:** `partial`

### U-3 · Early repayment flow
- **Необходимые изменения:** из Active card → Default → copy → loading/error → погашение обновляет ЛК/архив.
- **Figma:** §07 Active + §08.
- **Reuse:** `EarlyRepaymentView`, archive reconcile.
- **Критерии:** 4 состояния + обновление снимка.
- **Статус:** `partial`

### U-4 · Profile documents & banks
- **Необходимые изменения:** переключение doc states; CRUD банков + primary feedback.
- **Figma:** §10.
- **Reuse:** `ProfilePage`, account.documents / bankAccounts.
- **Критерии:** frames §10.
- **Статус:** `partial` (QA-03: 4 doc states via controller chips on personal tab — Missing/`60:7432`, Under Review/`60:7906`, Partially Rejected/`60:8588`, Verified/`60:6717`; banks chips remain on requisites tab)

### U-5 · Auth journeys
- **Необходимые изменения:** login errors; invite registration; invalid link. `#/set-password` — только после ответа Q2 (не противоречить Figma молча).
- **Figma:** §01.
- **Reuse:** auth context.
- **Критерии:** §01 frames.
- **Статус:** `partial` (server/invalid-link/loading wired; set-password остаётся demo recovery path / Q2)

### U-6 · Landing → cabinet (если in scope)
- **Необходимые изменения:** связать M-1 с auth.
- **Figma:** §00.
- **Reuse:** routing.
- **Критерии:** два landing сценария.
- **Статус:** `partial` (Войти / Отправить заявку → login|register; Figma interactions на лендинге = NONE)

---

## Подключение недостающей интерактивности

### I-1 · Informer dismiss
- **Необходимые изменения:** закрытие → `Informer Closed` (`185:17509`).
- **Figma:** `185:17509`, Informer component.
- **Reuse:** account/UI flag в `PrototypeContext`.
- **Критерии:** сценарий Rejected ↔ Closed.
- **Статус:** `done` (`dismissInformer` / `dismissedInformerIds`; Rejected copy + empty limit/table; X → Closed; сброс при смене статуса/сценария)

### I-2 · Bank modal async/error paths
- **Необходимые изменения:** кнопки/тайминги демо Loading, Not Found, DaData Error, Save Error.
- **Figma:** `133:*` frames.
- **Reuse:** `BankDetailsForm`.
- **Критерии:** каждый state открывается из панели или trigger.
- **Статус:** `done` (триггеры БИК/счёта + help text в demo panel)

### I-3 · Calculator validation & submit error
- **Необходимые изменения:** empty/min/max UI; submit error `86:12781`.
- **Figma:** `97:*`, `86:12781`.
- **Reuse:** calculator + wizard submit.
- **Критерии:** frames достижимы.
- **Статус:** `done` (in-flow empty/min/max validation; submit error via счёт …1111 → `AdvanceSubmissionErrorStep`)

### I-4 · Document format error & multi-slot LE
- **Необходимые изменения:** Invalid File Format; LE multi-person upload.
- **Figma:** `94:37667`, LE frames.
- **Reuse:** doc upload simulation.
- **Критерии:** frames §05.
- **Статус:** `partial` (invalid format/size on upload; LE multi-person layouts; pixel re-QA)

### I-5 · Early repayment loading
- **Необходимые изменения:** состояние Loading.
- **Figma:** `115:13391`.
- **Reuse:** `EarlyRepaymentView`.
- **Критерии:** frame Loading.
- **Статус:** `done` (loading/error via PrototypeControls chips; не в продуктовом UI)

### I-6 · Profile feedback toasts/overlays
- **Необходимые изменения:** Add/Edit Success, Save Error, Primary Changed/Error, Load Error/Loading.
- **Figma:** `120:*`.
- **Reuse:** `Toast` / `Modal`, `ProfilePage`.
- **Критерии:** frames §10 bank feedback.
- **Статус:** `partial` (toasts Add/Edit/Primary; overlays save/primary via …0000/…9999; loading flash on requisites tab; empty scenario; pixel re-QA)

---

## Финальное тестирование

### T-1 · Visual QA loop
- **Необходимые изменения:** для каждого CURRENT frame: Figma screenshot → localhost same viewport → diff → fix.
- **Figma:** все §00–§10 + Informer.
- **Reuse:** `.visual-qa/`, browser 1440×1024.
- **Критерии:** нет P0 визуальных разрывов; артефакты в `.visual-qa/`.
- **Статус:** `partial` (audit started; sync-audit samples exist)

### T-2 · Scenario matrix
- **Необходимые изменения:** чеклист сценариев из `FIGMA_SCREEN_MAP` §3 + panel scenarios.
- **Критерии:** все актуальные сценарии кликабельны; открытые Q задокументированы.
- **Статус:** `partial` (DESIGN_QA_REPORT QA-05/06/10 Pass: calc chips sync, ЛК Default=`12:11094`, panel bottom-left + main pad — no CTA steal)

### T-3 · Regression
- **Необходимые изменения:** unit tests (`financialCalculations`, `navigation`, `bankAccounts`, `status`, `advanceDetail`); smoke routes.
- **Reuse:** vitest suite.
- **Критерии:** green на затронутых тестах после изменений кода (когда начнутся).
- **Статус:** `partial` (2026-12-12: status + navigation tests green; `tsc` OK; `vite build` OK; smoke login/overdue/early-loading/auth errors)

---

## Порядок работ (кратко)

1. **D-1 + DS-2 + E-02** (данные + Informer + dashboard states) — P0  
2. **DS/C bank modals + E-06** — P0  
3. **E-07 status model + M-4 Overdue** — P0  
4. **E-03 First Advance visual** — P0  
5. **E-05/M-3 docs, E-08/I-5 early repay, E-10/I-6 profile, E-01 auth** — P1  
6. **M-1 Landing / U-6** — после Q1  
7. **T-1 / T-2** непрерывно  

Open questions — см. `FIGMA_SYNC_PLAN.md` §5.
