# AGENTS — Ко-Фи Кредо prototype

## Sources of truth (priority)

1. **Figma** — дизайн, тексты, состояния, пользовательские сценарии.  
   File: [`iZLAyIb9M2YtjcgethHNvn`](https://www.figma.com/design/iZLAyIb9M2YtjcgethHNvn/Кофи-Личный-кабинет?node-id=0-1) · актуально **Page 1** (`00`–`10` + «Кредо · Компоненты»).  
   Page 2–3 и слои с пометкой Legacy — **не canonical** (архив).
2. **`FIGMA_SCREEN_MAP.md`** — инвентарь актуальных фреймов (node id + deep links). Не решать состав экранов по коду.
3. **`FIGMA_SYNC_PLAN.md`** — аудит разрывов код ↔ Figma (категории, приоритеты, open questions).
4. **`PROTOTYPE_PLAN.md`** — **план работ** (что делать дальше). Не подменяет Figma.
5. **Код** (`src/`) — текущая реализация. Может отставать от Figma; не считать устаревший UI «утверждённым дизайном».
6. **`PROTOTYPE_PLAN_LEGACY.md`** — архив предыдущего плана; не источник дизайна.

## Working rules

- Перед правками UI: Figma MCP (`create_session` → screenshot / design context текущего фрейма) → localhost тот же viewport → правка → повторный скрин. Skills: `figma-use` / `figma-design-to-code` по требованиям плагина.
- Не упрощать и не «улучшать» макет. Не выкидывать сценарии Figma только потому, что их нет в коде.
- Архитектуру не ломать без нужды: `PrototypeContext`, `mockData` / `account`, `financialCalculations`, существующие `Advance*`, layout, auth.
- Минимальные точечные изменения; не регенерировать экраны целиком.
- Неясная бизнес-логика в Figma → зафиксировать вопрос в плане/sync; не выдумывать.

## Workspace shortcuts

- Dev: Vite `http://127.0.0.1:5173`
- Visual QA artifacts: `.visual-qa/` (sync audit: `.visual-qa/sync-audit/`)
- Cursor rules: `.cursor/rules/` (token-efficiency, figma-design-source, figma-visual-qa)

## Vite dev-сервер

Vite dev-сервер запускается **пользователем вручную** в отдельном терминале.

- Используй существующий `localhost:5173` / `http://127.0.0.1:5173` для проверки прототипа.
- **Не** запускай Vite через терминал AI-агента.
- **Не** останавливай и **не** перезапускай существующий сервер.
- Используй Hot Reload для проверки изменений.
- Если сервер недоступен — сообщи об этом пользователю (не поднимай его сам).
- Не оставляй длительно работающие команды в терминале агента.
