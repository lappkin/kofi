# FIGMA_SYNC_PLAN — аудит прототипа vs Figma

**Дата аудита:** 2026-12-12  
**Figma:** [`iZLAyIb9M2YtjcgethHNvn`](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=0-1) · Page 1 актуально  
**Карта экранов:** `FIGMA_SCREEN_MAP.md`  
**Прототип:** `http://127.0.0.1:5173` (React/Vite)  
**Скриншоты сравнения:** `.visual-qa/sync-audit/`  
**Код приложения не менялся.**

---

## 1. Scope & method

- Источник истины: Figma Page 1 (`00`–`10` + «Кредо · Компоненты»), не legacy `PROTOTYPE_PLAN` / Page 2–3.
- Аудит по группам из `FIGMA_SCREEN_MAP.md`: скрин Figma → маршрут/компонент в коде → localhost 1440×1024 → классификация разрывов.
- `get_design_context` — точечно (Informer и др.); не весь файл.
- Page 2–3 и `Кредо / File Upload (legacy)` — **out of scope / archive**.

---

## 2. Summary counts (by category)

| Категория | Кол-во (оценка) |
|---|---|
| Отсутствующий экран | 3+ (лендинг ×2; часть LE/Foreign docs; Overdue card as first-class) |
| Устаревший экран | 2 (`#/set-password` вне Page 1; help/out-of-scope CTA) |
| Некорректный layout | 6+ (Informer, Dashboard лимит/таблица, Early Repayment, Profile docs, Bank modal errors, Advance summary) |
| Некорректные компоненты | 5+ (Informer, Status set incomplete, File Upload, Bank modal DaData states, Document Person) |
| Устаревшие тексты | 4+ (клиент/юрлицо, подписи лимита/informer, калькулятор copy vs «Выбор суммы») |
| Некорректные демонстрационные данные | 5+ (лимит 5 670 000 vs 218 875; аванс 2 430 000 vs 8 100 000; ИП Соколов vs Константинопольский/ООО) |
| Отсутствующие состояния | 20+ (auth server/loading/link; dashboard rejected closed; bank DaData/Not Found/Save Error; docs format/foreign/LE; early loading; profile doc/bank feedback) |
| Устаревший пользовательский сценарий | 3 (recovery→set-password; статусы аванса только active/archived; OCR/ВНЖ только Page 2) |
| Отсутствующая интерактивность | 8+ (закрытие Informer; DaData loading/errors; primary-account toasts; early repayment loading; landing calculator; invalid registration link) |

Приоритеты ниже: **P0** блокирует визуальный QA / демо заказчику; **P1** полный сценарий Page 1; **P2** polish / edge.

---

## 3. Grouped fixes (shared → screens → scenarios)

### A. Shared components (делать первыми)

| ID | Тип | Описание | Figma | Код | P |
|---|---|---|---|---|---|
| C1 | Некорректные компоненты | **Informer**: warning-фон `#FA93131A`, иконка Warning 24, title 18/medium, CTA снизу (не справа), опциональный step | `Кредо / Informer` `166:17298` · [link](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=166-17298) · `.visual-qa/sync-audit/figma-informer.png` | `DashboardPage.tsx` (inline) | P0 |
| C2 | Некорректные компоненты | Sidebar/Header/Stepper/Status/Limit — сверить с DS `70:9769` (иконки нав, бейджи, лимит-карточка) | секция `70:9769` | `VerticalLayout`, `StatusBadge`, `AdvanceStepper`, `PageHeader` | P0 |
| C3 | Legacy | **Не использовать** `Кредо / File Upload (legacy)` `32:4526` | `70:9846` | — | — |
| C4 | Некорректные компоненты | Bank Details Modal: состояния Loading / Bank Not Found / DaData Error / Save Error (Add+Edit) | `133:19612` и siblings · [Bank Not Found](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=133-19612) · `figma-bank-not-found.png` | `BankDetailsForm.tsx`, `bankDirectory.ts` (демо без DaData UX) | P0 |
| C5 | Отсутствующие состояния | Document upload: Invalid File Format + Foreign/LE layouts | `94:37667`, `35:17274`, `29:16402`, `35:17621` | `AdvanceDocumentsStep.tsx` (только ИП РФ passport ×2) | P1 |
| C6 | Некорректные компоненты | Advance status model: в Figma есть **Pending / Active / Overdue / Repaid / Rejected**; в коде `active \| overdue \| archived \| repaid` | `66:8651`…`66:9946`, esp. Overdue `66:9271` | overdue wired; repaid≈archived label | P1 |

### B. Screens

| ID | Тип | Описание | Figma | Код | P |
|---|---|---|---|---|---|
| S00 | Отсутствующий экран | Лендинг Manual / Zvonko — **добавлены** `#/landing` / `#/landing-zvonko` (presence; pixel QA секций later) | `41:22641`, `41:22139` · `figma-landing-manual.png` | `LandingPage` | P1 → partial |
| S01a | Отсутствующие состояния | Login: Loading / Server Error (и сверка empty/invalid) | `78:10730`, `78:10614`, … | `LoginPage` — spinner loading + `server@error.test`; empty/invalid — есть; pixel re-QA | P2 |
| S01b | Отсутствующие состояния | Registration: Loading / Server / Already Exists / Invalid Link | `79:*` | `RegisterPage` — ServerErr1 / `#/register-invalid` / exists; loading spinner | P2 |
| S01c | Устаревший экран | `#/set-password` есть в коде, отдельного фрейма на Page 1 нет | — | `RegisterPage mode=set-password`, `navigation.ts` | P2 / Q |
| S02a | Некорректные демонстрационные данные | Dashboard Default: лимит **5 670 000 / 8 100 000**, аванс **2 430 000**, клиент **ИП Соколов А.В.** | `12:11094` · `figma-dashboard-default.png` vs `localhost-dashboard-default.png` | `mockData.ts` → `218 875` / аванс `8 100 000` / ООО «Звук и Свет» | P0 |
| S02b | Некорректный layout | Incomplete Documents Informer vs макет (см. C1) | `166:17299` · `figma-dashboard-incomplete-docs.png` vs `localhost-dashboard-needs-docs.png` | `DashboardPage` | P0 |
| S02c | Отсутствующие состояния | First Application Pending / Approved / Rejected (+ Informer Closed) | `83:11996`, `84:12174`, `85:12957`, `185:17509` | сценарии `preliminary` / status select — неполные UI/copy | P0 |
| S02d | Отсутствующие состояния | Limit Exhausted copy/layout | `82:11843` | scenario `exhausted` | P1 |
| S03a | Некорректный layout / тексты | First Advance «Выбор суммы» и Deferral-варианты vs текущий калькулятор | `157:59637`, `152:17578`, `152:17863` · `figma-first-advance-amount.png` vs `localhost-new-advance.png` | `AdvanceCalculator`, `NewAdvancePage` | P0 |
| S03b | Отсутствующие состояния | Empty / Below Min / Above Max / Calculating / Calculation Error / Submit Error | `97:*`, `94:38240`, `94:38722`, `86:12781` | частично via scenarios `invalid-amount`, `calculator-loading`, `calculation-failure` | P1 |
| S04 | Некорректный layout | Repeat Advance (без лишнего first-stepper) + Success | `43:24471`, `52:26282` | `isSubsequentAdvanceFlow` — есть, визуально сверить | P1 |
| S05 | Отсутствующие состояния | Docs IE uploading/error/format + LE/Foreign | §05 map | `AdvanceDocumentsStep` | P1 |
| S06 | Отсутствующие состояния | Bank Default page + полный набор модалок (см. C4) | §06 map | `AdvanceBankStep`, `BankDetailsForm` | P0 |
| S07 | Отсутствующие состояния / Устаревший сценарий | Карточки Pending / Overdue / Rejected / Repaid | §07 · `figma-advance-overdue.png` | `overdue` + баннер wired; repaid≈archived; pixel QA | P1 |
| S08 | Отсутствующие состояния | Early Repayment Loading; layout Default/Copied/Error | `115:12581`…`115:13614` · `figma-early-repayment.png` | `EarlyRepaymentView` — loading demo button; layout re-QA | P2 |
| S09 | Некорректный layout | Archive Empty / Populated | `35:18617`, `35:19264` | `ArchivePage` | P2 |
| S10 | Отсутствующие состояния | Profile docs: Missing / Under Review / Partially Rejected; bank success/error/loading/primary change | §10 map · `figma-profile-verified.png` | `ProfilePage` — упрощённые статусы/тосты | P1 |

### C. User scenarios (после компонентов/экранов)

| ID | Тип | Описание | P |
|---|---|---|---|
| U1 | Устаревший пользовательский сценарий | Демоданные и персонаж привести к макету (Соколов / цифры Default) | P0 |
| U2 | Отсутствующая интерактивность | Закрытие Informer (Rejected / Informer Closed) — **done (I-1)** | P1 |
| U3 | Отсутствующая интерактивность | Полный first-application lifecycle: pending → approved/rejected + incomplete docs/bank resume | P0 |
| U4 | Отсутствующая интерактивность | Демо DaData: loading, not found, error, save error | P1 |
| U5 | Отсутствующий экран | Лендинг → вход/регистрация — wired (Войти / форма → auth) | P1 → partial |
| U6 | Отсутствующая интерактивность | Early repayment loading + copy requisites parity | P1 |

---

## 4. Visual evidence (sync-audit)

| Файл | Назначение |
|---|---|
| `figma-dashboard-default.png` / `localhost-dashboard-default.png` | Лимит, клиент, сумма аванса |
| `figma-dashboard-incomplete-docs.png` / `localhost-dashboard-needs-docs.png` | Informer |
| `figma-first-advance-amount.png` / `localhost-new-advance.png` | Калькулятор / Выбор суммы |
| `figma-bank-not-found.png` | Модалка Bank Not Found |
| `figma-informer.png` | Компонент Informer |
| `figma-early-repayment.png` | Досрочное погашение |
| `figma-profile-verified.png` | Профиль |
| `figma-landing-manual.png` | Лендинг (отсутствует в коде) |
| `figma-advance-overdue.png` | Карточка Overdue |
| `figma-dashboard-rejected.png` | Rejected dashboard |

---

## 5. Open questions (не выдумывать)

1. Нужен ли **лендинг** (`00`) в кликабельном ЛК-прототипе или только кабинет?
2. `#/set-password` / «Не помню пароль» — оставить демо-обход или убрать, пока нет фрейма на Page 1?
3. Пустой «новый клиент без заявок» — отдельного dashboard-фрейма на Page 1 нет; брать DS `Доступный лимит / новый клиент` или legacy Page 3?
4. Repeat Advance: только Balanced + Success на Page 1 — переиспользовать ли validation/Deferral из First Advance?
5. Статус **Overdue** и отдельный **Repaid** vs текущий `archived`/`Погашен` — продуктовая модель?
6. OCR / ВНЖ — только Page 2; исключать из прототипа?
7. Комиссия/«ориентировочно» в калькуляторе — демо-формула OK или ждать бизнес-формулу?
8. Informer Closed — persist dismiss per application или session?

---

## 6. Out of scope / archive

- **Page 2** (`1:23237`) — Co-Fi :: Zvonko flow, не canonical.
- **Page 3** (`1:41680`) — старые эксперименты / дубли.
- **Кредо / File Upload (legacy)** (`32:4526` в `70:9846`) — не брать в реализацию.
- Предыдущий план: `PROTOTYPE_PLAN_LEGACY.md` (архив). Актуальный план работ — новый `PROTOTYPE_PLAN.md`.

---

## 7. Top P0 (для следующего спринта)

1. ~~Демоданные Dashboard Default → цифры~~ (available 5 670 000 / аванс 2 430 000; персонаж — Q).  
2. ~~Компонент **Informer**~~ + dismiss I-1.  
3. Состояния ЛК первой заявки (Pending / Approved / Rejected) — Rejected/Closed ok; Pending/Approved layout partial.  
4. Bank modal error/empty-directory states.  
5. Модель статусов карточки аванса (Overdue и др.).  
6. Визуальная сверка First Advance / Выбор суммы + Deferral.
