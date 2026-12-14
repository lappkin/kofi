# FIGMA_SCREEN_MAP — Ко-Фи Кредо

Источник: [Кофи-Личный-кабинет](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=0-1)  
`fileKey`: `iZLAyIb9M2YtjcgethHNvn`  
Инвентаризация: структура страниц/секций/фреймов через Figma MCP (`create_session`, `get_metadata`, `use_figma`). Design context по экранам не загружался.

Ссылки ниже: `…?node-id={id с дефисами}`.

---

## 0. Классификация источника

| Страница | Node | Роль |
|---|---|---|
| **Page 1** | `0:1` | **Актуальный** источник требований (нумерованные секции `00`–`10`, DS «Кредо · Компоненты») |
| **Page 2** | `1:23237` | **Архив / legacy** — flow `Co-Fi :: Zvonko`, коннекторы, неименованные экраны |
| **Page 3** | `1:41680` | **Архив / экспериментальный** — старые `Co-Fi Кредо :: …`, дубли лендинга/ЛК |

Правило актуальности (эвристика по файлу):
- **Актуальные** — фреймы внутри секций `00`–`10` и `08` на Page 1 + компоненты в «Кредо · Компоненты» (кроме явно Legacy).
- **Устаревшие** — `07 · Архив · Legacy`, Page 2, Page 3.
- **Неопределённые** — см. §9 (нет явной метки «актуально» в файле; нумерация секций на Page 1 — основной сигнал).

---

## 1. Актуальные разделы (Page 1)

| # | Секция | Node | Ссылка |
|---|---|---|---|
| DS | Кредо · Компоненты | `70:9769` | [link](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=70-9769) |
| 00 | Лендинг | `107:19223` | [link](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=107-19223) |
| 01 | Вход и регистрация | `107:19214` | [link](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=107-19214) |
| 02 | Личный кабинет | `107:19215` | [link](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=107-19215) |
| 03 | Оформление первого аванса | `107:19216` | [link](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=107-19216) |
| 04 | Оформление последующих авансов | `107:19217` | [link](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=107-19217) |
| 05 | Загрузка документов | `107:19218` | [link](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=107-19218) |
| 06 | Подтверждение реквизитов | `107:19219` | [link](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=107-19219) |
| 07 | Карточка аванса | `107:19220` | [link](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=107-19220) |
| 08 | Досрочное погашение | `115:12580` | [link](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=115-12580) |
| 09 | Архив авансов | `107:19221` | [link](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=107-19221) |
| 10 | Профиль пользователя | `107:19222` | [link](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=107-19222) |
| — | Tooltip / Срок не фиксированный | `440:17335` | [link](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=440-17335) |

---

## 2. Экраны (актуальные фреймы)

Колонка **Статус**: `актуально` | `неопределённо`. Связанные модалки/состояния — по имени фрейма и DS.

### 00 — Лендинг · сценарий: маркетинговый вход / расчёт лимита

| Название | Node | Сценарий | Связанные состояния | Статус |
|---|---|---|---|---|
| Landing / Manual Income Entry | `41:22641` | Ручной ввод доходов | длинный лендинг | актуально |
| Landing / Zvonko Income | `41:22139` | Доходы из Звонко (предзаполнение) | длинный лендинг | актуально |

### 01 — Вход и регистрация · сценарий: auth

| Название | Node | Сценарий | Связанные состояния | Статус |
|---|---|---|---|---|
| Login / Default | `17:2938` | Вход | default | актуально |
| Login / Loading | `78:10730` | Вход | loading | актуально |
| Login / Empty Fields | `78:10337` | Вход | validation empty | актуально |
| Login / Invalid Email | `78:10426` | Вход | invalid email | актуально |
| Login / Invalid Credentials | `78:10518` | Вход | wrong credentials | актуально |
| Login / Server Error | `78:10614` | Вход | server error | актуально |
| Registration / Default | `10:9827` | Первый вход / создание пароля | default | актуально |
| Registration / Loading | `79:10942` | Регистрация | loading | актуально |
| Registration / Invalid Password | `79:10185` | Регистрация | password rules | актуально |
| Registration / Password Mismatch | `79:10345` | Регистрация | mismatch | актуально |
| Registration / Account Already Exists | `79:10497` | Регистрация | account exists | актуально |
| Registration / Server Error | `79:10674` | Регистрация | server error | актуально |
| Registration / Invalid Registration Link | `79:10845` | Регистрация | bad invite link | актуально |

### 02 — Личный кабинет · сценарий: dashboard / лимит / первая заявка

| Название | Node | Сценарий | Связанные состояния | Статус |
|---|---|---|---|---|
| Dashboard / Default | `12:11094` | Есть активные авансы / частичный лимит | таблица, лимит Partially Available | актуально |
| Dashboard / First Application Pending | `83:11996` | Первая заявка на рассмотрении | informer / pending | актуально |
| Dashboard / First Application Approved | `84:12174` | Первая заявка одобрена | First Approved | актуально |
| Dashboard / First Application Rejected | `85:12957` | Первая заявка отклонена | Rejected + informer | актуально |
| Dashboard / First Application Rejected / Informer Closed | `185:17509` | Отклонение, informer закрыт | Rejected | актуально |
| Dashboard / Limit Exhausted | `82:11843` | Лимит исчерпан | Exhausted | актуально |
| Dashboard / Incomplete Application / Documents | `166:17299` | Незавершённая заявка → документы | Incomplete Documents | актуально |
| Dashboard / Incomplete Application / Bank Details | `166:17447` | Незавершённая заявка → реквизиты | Incomplete Bank Details | актуально |

Пустой «новый клиент без заявок» как отдельный dashboard-фрейм на Page 1 **не найден** (есть вариант компонента лимита `новый клиент` — см. DS; на Page 3 есть legacy «нет авансов»). → **неопределённо**, нужно уточнение.

### 03 — Первый аванс · сценарий: калькулятор условий (степпер шаг 1)

| Название | Node | Сценарий | Связанные состояния | Статус |
|---|---|---|---|---|
| First Advance / Выбор суммы | `157:59637` | Выбор суммы (базовый) | условия | актуально |
| First Advance / Fast Repayment | `49:7637` | Быстрое погашение 100% | без отсрочки | актуально |
| First Advance / Fast Repayment / Deferral | `152:17578` | Быстрое + отсрочка | deferral | актуально |
| First Advance / Balanced Repayment | `49:7505` | Сбалансированное | share slider | актуально |
| First Advance / Balanced Repayment / Deferral | `152:17863` | Сбалансированное + отсрочка | deferral | актуально |
| First Advance / Calculating | `94:38240` | Расчёт | loading summary | актуально |
| First Advance / Calculation Error | `94:38722` | Ошибка расчёта | error + retry | актуально |
| First Advance / Empty Amount | `97:13037` | Пустая сумма | invalid input | актуально |
| First Advance / Below Minimum | `97:12287` | Ниже минимума | invalid input | актуально |
| First Advance / Above Maximum | `97:12670` | Выше максимума | invalid input | актуально |
| Advance Submission / Error | `86:12781` | Ошибка отправки заявки | submit error | актуально |

Tooltip: `440:17335` Tooltip / Срок не фиксированный — актуально (вспомогательный).

### 04 — Последующие авансы · сценарий: повторная заявка (без степпера документов?)

| Название | Node | Сценарий | Связанные состояния | Статус |
|---|---|---|---|---|
| Repeat Advance / Balanced Repayment | `43:24471` | Повторный аванс, balanced | калькулятор без полного first-flow | актуально |
| Advance Submission / Success | `52:26282` | Заявка отправлена | success confirmation | актуально |

**Неопределённо:** для последующих авансов на Page 1 нет отдельных Fast/Deferral/validation-фреймов (только Balanced + Success). Нужно уточнить, переиспользуются ли кадры из §03.

### 05 — Загрузка документов · сценарий: шаг 2 первой заявки

| Название | Node | Сценарий | Связанные состояния | Статус |
|---|---|---|---|---|
| Document Upload / IE / Russian Citizen | `17:3305` | ИП, РФ, empty | empty dropzones | актуально |
| Document Upload / IE / Foreign Citizen | `35:17274` | ИП, иностранец | foreign docs | актуально |
| Document Upload / Legal Entity / Russian Citizen | `29:16402` | ЮЛ, РФ | multi-person | актуально |
| Document Upload / Legal Entity / Foreign Citizen | `35:17621` | ЮЛ, иностранец | multi-person | актуально |
| Document Upload / IE / Uploading | `29:15522` | Загрузка файла | uploading | актуально |
| Document Upload / IE / Upload Error | `29:15925` | Ошибка загрузки | upload error | актуально |
| Document Upload / IE / Invalid File Format | `94:37667` | Неверный формат | format error | актуально |

**Неопределённо:** на Page 2 есть flow «ВНЖ», OCR/распознавание паспорта — на актуальной Page 1 отдельных фреймов нет. Уточнить, в scope ли OCR/ВНЖ.

### 06 — Подтверждение реквизитов · сценарий: шаг 3 первой заявки + модалки счёта

| Название | Node | Сценарий | Связанные состояния / модалки | Статус |
|---|---|---|---|---|
| Bank Details / Default | `17:3771` | Есть счёт, подтверждение | page default | актуально |
| Bank Details / Add Modal | `35:18371` | Добавление счёта | Overlay Add default | актуально |
| Bank Details / Add Modal / Filled | `81:31484` | Add filled | modal | актуально |
| Bank Details / Add Modal / Autocomplete | `81:32902` | DaData suggest | modal | актуально |
| Bank Details / Add Modal / Saving | `81:32448` | Сохранение | modal loading | актуально |
| Bank Details / Add Modal / Validation Error | `81:31992` | Валидация | modal error | актуально |
| Bank Details / Add Modal / Loading | `133:19142` | Загрузка справочника | modal | актуально |
| Bank Details / Add Modal / Bank Not Found | `133:19612` | Банк не найден | modal | актуально |
| Bank Details / Add Modal / DaData Error | `133:20091` | Ошибка DaData | modal | актуально |
| Bank Details / Add Modal / Save Error | `133:20561` | Ошибка сохранения | modal | актуально |
| Bank Details / Edit Modal | `126:14539` | Редактирование | Overlay Edit | актуально |
| Bank Details / Edit Modal / Filled | `126:14825` | Edit filled | modal | актуально |
| Bank Details / Edit Modal / Autocomplete | `126:15111` | Edit suggest | modal | актуально |
| Bank Details / Edit Modal / Saving | `126:15414` | Edit saving | modal | актуально |
| Bank Details / Edit Modal / Validation Error | `126:15701` | Edit validation | modal | актуально |
| Bank Details / Edit Modal / Loading | `133:21039` | Edit loading | modal | актуально |
| Bank Details / Edit Modal / Bank Not Found | `133:21509` | Edit not found | modal | актуально |
| Bank Details / Edit Modal / DaData Error | `133:21988` | Edit DaData | modal | актуально |
| Bank Details / Edit Modal / Save Error | `133:22458` | Edit save error | modal | актуально |

Empty bank на шаге заявки: отдельного фрейма «нет счетов» в §06 нет; empty есть в профиле (`60:9541`). → **неопределённо** для first-flow empty.

### 07 — Карточка аванса · сценарий: детали / статусы аванса

| Название | Node | Сценарий | Связанные состояния | Статус |
|---|---|---|---|---|
| Advance Details / Pending | `66:8651` | На рассмотрении | conditions pending | актуально |
| Advance Details / Active | `66:8921` | Активный / выдан | history filled | актуально |
| Advance Details / Overdue | `66:9271` | Просрочен | overdue | актуально |
| Advance Details / Repaid | `66:9615` | Погашен | repaid | актуально |
| Advance Details / Rejected | `66:9946` | Отклонён | rejected | актуально |

### 08 — Досрочное погашение

| Название | Node | Сценарий | Связанные состояния | Статус |
|---|---|---|---|---|
| Early Repayment / Default | `115:12581` | Реквизиты для досрочки | default | актуально |
| Early Repayment / Copied | `115:12984` | Скопировано | toast/copied | актуально |
| Early Repayment / Loading | `115:13391` | Загрузка | loading | актуально |
| Early Repayment / Error | `115:13614` | Ошибка | error | актуально |

### 09 — Архив

| Название | Node | Сценарий | Связанные состояния | Статус |
|---|---|---|---|---|
| Archive / Empty | `35:18617` | Пустой архив | empty | актуально |
| Archive / Populated | `35:19264` | Есть архивные | table filled | актуально |

### 10 — Профиль

| Название | Node | Сценарий | Связанные состояния / модалки | Статус |
|---|---|---|---|---|
| Profile / Personal Data / Verified Documents | `60:6717` | ПДн, документы verified | verified | актуально |
| Profile / Personal Data / Missing Documents | `60:7432` | Нет документов | upload CTA | актуально |
| Profile / Personal Data / Documents Under Review | `60:7906` | На проверке | pending review | актуально |
| Profile / Personal Data / Partially Rejected Documents | `60:8588` | Частичный отказ | rejected slots | актуально |
| Profile / Bank Details / Populated | `60:9261` | Реквизиты заполнены | cards | актуально |
| Profile / Bank Details / Empty | `60:9541` | Нет реквизитов | empty | актуально |
| Profile / Bank Details / Add Modal | `94:37044` | Add из профиля | Overlay Add | актуально |
| Profile / Bank Details / Edit Modal | `120:13166` | Edit из профиля | Overlay Edit | актуально |
| Profile / Bank Details / Primary Account Changed | `120:13636` | Смена основного | success feedback | актуально |
| Profile / Bank Details / Add Success | `120:13846` | Успех добавления | success | актуально |
| Profile / Bank Details / Edit Success | `120:14066` | Успех редактирования | success | актуально |
| Profile / Bank Details / Save Error | `120:14276` | Ошибка сохранения | Overlay Save Error | актуально |
| Profile / Bank Details / Change Primary Error | `120:14699` | Ошибка смены primary | error | актуально |
| Profile / Bank Details / Loading | `120:14918` | Загрузка списка | loading | актуально |
| Profile / Bank Details / Load Error | `120:15109` | Ошибка загрузки | load error | актуально |

---

## 3. Пользовательские сценарии (по актуальным макетам)

1. **Лендинг** — Manual vs Zvonko income → заявка/вход.
2. **Auth** — Login / Registration (invite link) + ошибки.
3. **Dashboard** — default / first pending|approved|rejected / exhausted / incomplete docs|bank.
4. **Первая заявка (3 шага степпера)** — Условия → Документы → Реквизиты → (успех/ошибка отправки).
5. **Повторная заявка** — условия (balanced) → success.
6. **Карточка аванса** — pending / active / overdue / repaid / rejected (+ early repayment).
7. **Архив** — empty / populated.
8. **Профиль** — персональные данные (4 doc-состояния) + банковские реквизиты (CRUD/primary/errors).
9. **Типы клиента на документах** — ИП/ЮЛ × РФ/иностранец.

---

## 4. Статусы авансов (из фреймов + DS)

Из §07 и `Кредо / Advance Conditions`:

| Статус (UI) | Где |
|---|---|
| Pending / на рассмотрении | `66:8651`, Mode=Pending |
| Active / Approved / выдан | `66:8921`, Mode=Approved |
| Overdue / просрочен | `66:9271`, Mode=Overdue |
| Repaid / погашен | `66:9615`, Mode=Repaid |
| Rejected / отклонён | `66:9946`, dashboard rejected |

Дополнительно на dashboard (заявка/лимит, не карточка): First Pending, First Approved, First Rejected, Incomplete Documents, Incomplete Bank Details, Limit Exhausted, Preliminary (компонент лимита).

Badge DS (`Status` instances): Neutral / Success / Warning / Error (Size=24). Точные подписи статусов в таблице — **не извлечены** (нужен design context / текст).

---

## 5. Пустые состояния

| Empty | Node / компонент |
|---|---|
| Archive / Empty | `35:18617` |
| Profile / Bank Details / Empty | `60:9541` |
| Document upload empty (IE RF) | `17:3305` |
| First Advance / Empty Amount | `97:13037` |
| Transaction History Empty | DS `66:8521` State=Empty |
| File Upload Empty | DS `37:7736` State=Empty |
| Limit «новый клиент» | DS `25:13206` |
| Dashboard «нет авансов» как полный экран | **нет на Page 1** → неопределённо (есть на Page 3 `1:46784`) |

---

## 6. Модальные окна

| Модалка | Где |
|---|---|
| Bank Details Modal — Add (все state) | §06 overlays + DS `36:13680` Mode=Add |
| Bank Details Modal — Edit (все state) | §06 + DS Mode=Edit |
| Overlay Save Error (профиль) | `120:14276` / `120:14313` |
| Tooltip «Срок не фиксированный» | `440:17335` |

Отдельных модалок подтверждения выхода / удаления счёта на Page 1 **не найдено**.

---

## 7. Ошибки и подтверждения

**Ошибки:** login/registration field & server; calculation error; amount empty/min/max; submit error; upload error / invalid format; bank modal validation / DaData / not found / save; early repayment error; profile bank load/save/primary errors.

**Loading:** login, registration, calculating, bank modal loading/saving, early repayment loading, profile bank loading, document uploading.

**Подтверждения / success:** Advance Submission / Success (`52:26282`); Profile Add/Edit Success; Primary changed; Early Repayment / Copied.

---

## 8. Шаги заявок

### Первая заявка (степпер `Кредо / Advance Stepper` ActiveStep=1|2|3)

| Шаг | Содержание | Основные фреймы |
|---|---|---|
| 1 | Условия / калькулятор | §03 (Fast/Balanced ± Deferral, validation, calculating) |
| 2 | Загрузка документов | §05 (IE/ЮЛ × citizenship + upload states) |
| 3 | Подтверждение реквизитов | §06 (default + Add/Edit modals) |
| После | Success / Error | `52:26282`, `86:12781` |

### Последующие заявки

| Шаг | Содержание | Фреймы |
|---|---|---|
| 1 | Условия | `43:24471` Repeat Advance / Balanced |
| После | Success | `52:26282` |

Документы/реквизиты в §04 как отдельные шаги **не разложены** → неопределённо, переиспользуются ли §05–§06.

---

## 9. Неопределённости (уточнить у дизайна/заказчика)

1. Является ли **вся Page 1** единственным актуалом, или часть фреймов внутри секций устарела после правок?
2. Есть ли актуальный **Dashboard empty / новый клиент** (полный экран)?
3. Scope **OCR / ВНЖ / распознавание** (есть на Page 2, нет на Page 1).
4. Повторный аванс: только Balanced или полный набор из §03?
5. Empty bank на шаге 3 заявки vs только в профиле.
6. Нумерация: секция `08` между `07` и `09` — актуально (да по содержимому); порядок в навигации продукта?
7. Лендинг в scope интерактивного ЛК-прототипа?
8. Page 3 кадр «изменение условий недоступно» (`1:48520`) — нужен ли актуальный аналог на Page 1? (**не найден**).

---

## 10. Дизайн-система (актуальные компоненты Page 1)

Секция: [Кредо · Компоненты](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=70-9769) `70:9769`

### 01 · Навигация и шаги `70:9770`
| Компонент | Node | Варианты |
|---|---|---|
| Sidebar Nav Item | `45:5834` | Default / Hover / Active / Focus |
| Stepper step | `19:11950` | Current / Completed / Upcoming |
| Advance Stepper | `20:3072` | ActiveStep 1 / 2 / 3 |
| Sidebar | `46:6102` | Cabinet|Archive|Profile × Photo|Initials |
| Header | `108:14963` | component |
| Header · Company Name | `146:23376` | frame (пример) |

### 02 · Аванс и операции `70:9771`
| Компонент | Node | Варианты |
|---|---|---|
| Доступный лимит | `25:13206` | Fully Available, новый клиент, Exhausted, Preliminary, First Approved, Rejected, Incomplete Documents, Incomplete Bank Details, Partially Available, Unassigned |
| Advance Conditions | `66:8476` | Pending|Approved|Overdue|Repaid × Deferral Yes|No |
| Transaction History | `66:8521` | Filled / Empty |
| Итоговые условия | `100:13380` | Default / Invalid Input / Calculating / Calculation Error / Submitting |
| Segmented Control Item | `150:16535` | Default / Hover / Selected / Disabled |
| Progress Bar / Income Share | `152:17015` | 50-50 / 100-0 |
| Slider | `161:16944` | Middle / End |

### 03 · Банковские реквизиты `70:9772`
| Компонент | Node | Варианты |
|---|---|---|
| Банковские реквизиты | `22:12247` | Default |
| Bank Details Modal | `36:13680` | Add|Edit × Default, Filled, Validation Error, Saving, Autocomplete, Save Error, DaData Error, Bank Not Found, Loading |
| Bank Account Card | `122:14618` | Primary Yes / No |

### 04 · Документы и загрузка `70:9773`
| Компонент | Node | Варианты |
|---|---|---|
| Document Person | `92:20704` | Collapsible × Expanded|Collapsed × Show Status |
| Document Section | `30:4334` | component |
| Document Card | `32:4588` | Slots 1 / 2 |
| Развороты паспорта | `29:13264` | component |
| File Upload | `37:7736` | Empty / Uploading / Uploaded / Upload Error / Pending Review / Verified / Rejected |
| Advance Documents | `66:8644` | Template / Signed |

### 06 · Статусы и иконки `93:12386`
Status instances: Neutral / Success / Warning / Error; eye icon.

### Прочее
| Компонент | Node | Примечание |
|---|---|---|
| Кредо / Informer | `166:17298` | dashboard banners |
| File Upload **(legacy)** | `32:4526` | секция `07 · Архив · Legacy` → **устаревший** |

Также используются библиотечные Co-Fi primitives (Status, Tooltip и т.д.) — полный каталог внешней библиотеки здесь не инвентаризировался.

---

## 11. Архив / устаревшее (не брать как source of truth)

### Page 1
- `70:9846` **07 · Архив · Legacy** — File Upload (legacy) `32:4526`

### Page 2 `1:23237`
Большой flow `Co-Fi :: Zvonko [1440]` + connectors (OCR, ВНЖ, учредители, старый ЛК). Экраны без стабильных продуктовых имён — **архив сценариев**.

### Page 3 `1:41680` / Section `1:46216`
Примеры (все **архив/эксперимент**):

| Название | Node |
|---|---|
| Личный кабинет [1440] (×2) | `1:46217`, `1:46266` |
| Новый аванс — основной | `1:46313` |
| Аванс — карточка | `1:46436` |
| Досрочное погашение — один аванс | `1:46532` |
| Архив | `1:46626` |
| Профиль | `1:46731` |
| ЛК — нет авансов | `1:46784` |
| Новый аванс — попап даты погашения | `1:46822` |
| Аванс — на рассмотрении | `1:46945` |
| Новый аванс — заявка отправлена | `1:47026` |
| ЛК — предварительный лимит | `1:48340` |
| Получить аванс — паспорт / реквизиты / подана | `1:48388`, `1:48449`, `1:48489` |
| Новый аванс — изменение условий недоступно | `1:48520` |
| Лендинг — заявка принята | `1:48557` |
| Вход вариант 2 / По центру | `1:48573` |
| Первый вход — создание пароля / mismatch | `1:48589`, `1:48601` |
| Старые Zvonko лендинги | `1:47332`, `1:47834` |

---

## 12. Сводка счётчиков (Page 1 актуальные секции экранов)

| Раздел | Кол-во фреймов экранов |
|---|---|
| 00 Лендинг | 2 |
| 01 Auth | 13 |
| 02 Dashboard | 8 |
| 03 First advance | 11 |
| 04 Repeat advance | 2 |
| 05 Documents | 7 |
| 06 Bank details | 19 |
| 07 Advance card | 5 |
| 08 Early repayment | 4 |
| 09 Archive | 2 |
| 10 Profile | 15 |
| Tooltip | 1 |
| **Итого экранных фреймов** | **~89** |

## 13. Presence в прототипе (2026-12-12)

| Раздел | Presence |
|---|---|
| 00 Лендинг | **added** `#/landing`, `#/landing-zvonko` |
| 01 Auth | present (+ `#/set-password` demo/Q2 — отдельного фрейма на Page 1 нет) |
| 02–04, 06–09 | present (states via scenarios; pixel QA ongoing) |
| 05 Documents | **added** IE Foreign / LE RF / LE Foreign + invalid format scenarios |
| 03 Submit Error | **added** `submission-failure` → `AdvanceSubmissionErrorStep` |
| 10 Profile bank feedback | **added** toasts + save/primary error overlays + loading/load-error/empty scenarios |
| Page 2–3 / Legacy | **out-of-scope** |
