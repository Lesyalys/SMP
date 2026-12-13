# Medic — Личный помощник СМП

Однопользовательское SPA для фельдшеров и врачей скорой медицинской помощи. За несколько секунд собирает содержимое вызывной карты по коду МКБ-10: шаблон текста карты (жалобы, анамнез, объективно, локальный статус), препараты с условиями назначения и расчётом дозы, тактики ведения и выписанные рецепты.

Дополнительно — подбор карты по описанию жалоб: чат-ассистент ищет похожие шаблоны в базе через векторный (RAG) поиск на эмбеддингах GigaChat.

## Возможности

| Маршрут        | Экран                                | Назначение                                                                             |
| -------------- | ------------------------------------ | -------------------------------------------------------------------------------------- |
| `/`            | `src/screens/Home.tsx`               | Главное меню: карты СМП, справочники, ассистент                                        |
| `/call`        | `src/screens/CallCardScreen.tsx`     | Карта вызова: дерево кодов, шаблон, препараты, тактики, рецепты; режимы редактирования |
| `/mkb`         | `src/screens/MkbDirectory.tsx`       | Полное справочное дерево МКБ-10                                                        |
| `/mkb/editor`  | `src/screens/MkbEditorScreen.tsx`    | Редактор дерева МКБ-10: создание, правка, скрытие, удаление узлов                      |
| `/medications` | `src/screens/AtxDirectoryScreen.tsx` | Справочник препаратов СМП: группы АТХ и препараты, поиск                               |
| `/assistant`   | `src/screens/AssistantScreen.tsx`    | Чат-ассистент: подбор карты по жалобам, анамнезу или наименованию                      |
| `/consultant`  | `src/screens/ConsultantScreen.tsx`   | Подбор карты по описанию (список результатов)                                          |

Приложение статическое (`base: "/ICD10/"`, `HashRouter`), деплой на GitHub Pages. Серверной части в репозитории нет — весь бэкенд в Supabase.

## Технологии

- **React 19** + **TypeScript** (`target: es2023`, `moduleResolution: bundler`)
- **Vite 8** (`@vitejs/plugin-react`), сборка в `dist/`
- **Tailwind CSS 4** через плагин `@tailwindcss/vite`; кастомные стили экранов — в `src/index.css`
- **react-router-dom 7** (`HashRouter`)
- **@supabase/supabase-js** — единственный слой доступа к данным
- **pnpm** — менеджер пакетов (`pnpm-lock.yaml`)
- **Vitest** + `@testing-library/react` (окружение `jsdom`)

## Структура

```text
client_smp/
├── index.html               # точка входа, <title>Medic — Помощник СМП</title>
├── vite.config.ts           # base: "/ICD10/", плагины react + tailwindcss
├── eslint.config.js         # flat config: js + typescript-eslint + react-hooks + react-refresh
├── vitest.config.ts         # окружение тестов (jsdom + setup)
├── scripts/
│   └── backfill-embeddings.mjs  # заполнение disease_template_embeddings (GigaChat)
├── public/assets/           # статика (фон medic.jpeg, favicon)
├── TODO.md                  # журнал задач продукта
└── src/
    ├── main.tsx             # createRoot + StrictMode
    ├── App.tsx              # HashRouter, таблица маршрутов, <Toaster>
    ├── index.css            # Tailwind + все кастомные стили экранов
    ├── types/               # ВСЕ интерфейсы предметной области
    │   ├── db.ts            # таблицы/патчи (Icd10Item, TactikItem, ConsultantResult, …)
    │   ├── drafts.ts        # черновики правок (TemplateDraft, DraftsState, …)
    │   ├── view.ts          # плоские UI-модели (MedicationView, …)
    │   └── chat.ts          # чат ассистента (ChatMessage, AssistantReply)
    ├── lib/                 # чистые функции без React и Supabase (+ *.test.ts)
    │   ├── constants.ts     # EMPTY, лимиты поиска, ALLOWED_ROOT_LEAVES, MAX_ANCESTOR_DEPTH
    │   ├── chat.ts          # сборка сообщений чата ассистента
    │   ├── embeddingSource.ts # текст шаблона для эмбеддинга
    │   ├── dose.ts          # calcDose / parseWeight
    │   ├── normalize.ts     # строки БД → MedicationView
    │   ├── templateDraft.ts / tacticsDraft.ts / medDraft.ts
    │   ├── tree.ts          # кэш детей, фильтр корней, isKnownLeaf
    │   ├── mkbForm.ts       # форма узла МКБ-10 → payload/патч + валидация
    │   └── id.ts / number.ts / sets.ts / result.ts / recipe.ts / clipboard.ts
    ├── DB/                  # весь доступ к данным (только SELECT/INSERT/UPDATE/DELETE)
    │   ├── supabase.ts      # создание клиента, проверка переменных окружения
    │   ├── assistant.ts     # askAssistant — вызов Edge Function для ассистента
    │   ├── consultant.ts    # lookupTemplates / findTemplates — supabase_consultant
    │   ├── templates.ts     # DISEASE_TEMPLATES + карточка SMP_ICD10
    │   ├── diagnosisCard.ts # сборка карты по цепочке предков (parentCache)
    │   ├── tactics.ts       # TACTIK / DIAGNOSIS_MEDICATION_TACTIC, чистка «сирот»
    │   ├── medications.ts   # ATX_AMBULANCE + привязка препаратов к диагнозу
    │   ├── saveMedications.ts / saveDiagnosisCard.ts # сценарии сохранения
    │   ├── icd10Tree.ts / smpTree.ts  # деревья кодов
    │   ├── routes.ts        # кэш путей введения через RPC get_routes
    │   └── session.ts       # hasActiveSession()
    ├── hooks/               # состояние и сценарии экранов
    │   ├── useAssistantChat.ts   # чат ассистента
    │   ├── useConsultantSearch.ts # подбор карт консультанта
    │   ├── useDiagnosisCard.ts   # выбор кода, шаблон, препараты, тактики
    │   ├── useCardSave.ts / useCallCardEditor.ts
    │   ├── useTemplateDraft.ts / useTacticsDrafts.ts / useMedDrafts.ts
    │   ├── useMkbTree.ts / useSmpTree.ts / useDebouncedSearch.ts
    │   ├── useTreeEditor.ts + useSmpTreeEditor / useIcd10TreeEditor
    │   └── useEditorAuth.ts / useCopyToClipboard.ts / useAtxPicker.ts
    ├── components/          # переиспользуемые UI (каждый ≤ 100 строк)
    │   ├── ui/ layout/ fields/ tree/ medications/ tactics/ templates/ recipes/
    │   ├── HomeSelectBtn.tsx     # кнопка главного меню (+ вариант assistant)
    │   ├── toast.ts / Toaster.tsx
    ├── screens/             # экраны (тонкие: хуки + компоненты)
    │   ├── Home.tsx, EditorLogin.tsx, AssistantScreen.tsx, ConsultantScreen.tsx
    │   ├── CallCardScreen.tsx + call-card/   # секции карты
    │   ├── MkbDirectory.tsx, MkbEditorScreen.tsx, AtxDirectoryScreen.tsx
    │   ├── assistant/            # AssistantChat, AssistantMessage, AssistantResults,
    │   │                         # AssistantComposer, AssistantExamples
    │   └── consultant/           # ConsultantResults, ConsultantResultCard, ConsultantExamples
    └── features/medications/     # раздел «Препараты СМП»
```

Архитектура слоёв (зависимости направлены только вниз):
`src/types` → `src/lib` (чистые функции) → `src/DB` (Supabase) → `src/hooks` → `src/components` → `src/screens`.

## Установка и запуск

Файл `.env` в корне обязателен (в `.gitignore`):

```dotenv
VITE_SUPABASE_URL=<URL проекта Supabase>
VITE_SUPABASE_ANON_KEY=<anon key>

# только для скрипта заполнения эмбеддингов (в бандл не попадает)
GIGACHAT_AUTHORIZATION_KEY=<ключ авторизации GigaChat>
GIGACHAT_SCOPE=GIGACHAT_API_PERS
GIGACHAT_MODEL=Embeddings-2
GIGACHAT_API_URL=https://api.giga.chat
EMBEDDING_BATCH=8
EMBEDDING_MAX_CHARS=1800
```

Без `VITE_SUPABASE_*` приложение падает на старте с осмысленной ошибкой из `src/DB/supabase.ts`.

```bash
pnpm install       # установка зависимостей
pnpm dev           # dev-сервер Vite с HMR
pnpm build         # продакшн-сборка в dist/ (base = /ICD10/)
pnpm preview       # локальный предпросмотр dist/
pnpm lint          # ESLint по всему проекту
pnpm typecheck     # tsc -p tsconfig.app.json --noEmit
pnpm test          # vitest в watch-режиме
pnpm test:run      # единичный прогон всех тестов
pnpm deploy        # публикация dist/ в GitHub Pages (gh-pages)
```

`vite build` проверку типов не делает — перед коммитом запускайте `pnpm typecheck`.

Перед коммитом: `pnpm typecheck` + `pnpm lint` + `pnpm test:run` + `pnpm build`.

## Модель данных (Supabase)

Таблицы читаются/пишутся напрямую через PostgREST из модулей `src/DB/`:

| Таблица                       | Роль                                                      | Поля, используемые в коде                                                                                    |
| ----------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `ICD10`                       | Полное справочное дерево МКБ-10                           | `ID`, `MKB_CODE`, `MKB_NAME`, `ID_PARENT` (**строка**), `REC_CODE` (путь вида `09.02`), `ACTUAL` (1 — виден) |
| `SMP_ICD10`                   | Подмножество кодов, используемых в СМП                    | `id`, `icd10_id`, `is_active`, `note`, `DISEASE_TEMPLATES_ID`                                                |
| `DISEASE_TEMPLATES`           | Шаблон текста карты                                       | `ID`, `COMPLAINTS`, `ANAMNESIS`, `OBJECTIVELY`, `LOCAL_STATUS`                                               |
| `ATX_AMBULANCE`               | Препараты и группы АТХ (`LEVEL` 1 — группа, 2 — препарат) | `ID`, `NAME`, `UNIT`, `CONTENT`, `RECIPE`, `ATX_ID`, `PARENT_RECID`, `LEVEL`                                 |
| `АТХ`                         | Справочник МНН (имя таблицы на кириллице)                 | `RECID`, `ATC_CODE`, `ATC_NAME`, `ATC_NAME_ENG`                                                              |
| `TACTIK`                      | Условия/параметры назначения препарата                    | `ID`, `ROUTES`, `CONDITION`, `DOSE_A` (взрослый), `DOSE_C` (ребёнок), `PRIORITY`                             |
| `DIAGNOSIS_MEDICATION_TACTIC` | Связка «диагноз ↔ препарат ↔ тактика»                     | `ID`, `ICD10_ID`, `AMBULANCE_ID`, `TACTIK_ID`, `TACTIK_TEXT`                                                 |
| `disease_template_embeddings` | Векторы шаблонов для RAG-поиска                           | `template_id`, `embedding vector(1024)`, `source_text`, `updated_at`                                         |

Дополнительно на стороне Supabase:

- RPC `get_routes` — список путей введения (`src/DB/routes.ts`);
- RPC `upsert_disease_template_embedding(p_template_id, p_embedding, p_source_text)` — запись/обновление вектора;
- RPC `search_disease_templates(query_embedding, match_threshold, match_count)` — векторный поиск с джойном `DISEASE_TEMPLATES`, `SMP_ICD10`, `ICD10` (возвращает `template_id`, `similarity`, тексты шаблона, `icd10_id`, `mkb_code`, `mkb_name`);
- Edge Function `supabase_consultant` — считает эмбеддинг GigaChat и вызывает `search_disease_templates`, возвращает `{ results: [{ templateId, similarity, complaints, anamnesis, objectively, localStatus, mkbCode, mkbName, icd10Id }] }`;
- Auth (email + пароль) через `supabase.auth.signInWithPassword` — требуется для записи в базу (`src/screens/EditorLogin.tsx`).

Важные семантические правила:

- Карта диагноза строится **по цепочке предков** кода: `fetchDiagnosisCard` собирает `ID → ID_PARENT` (до 15 уровней) и подтягивает записи со всех уровней, сортируя сначала по близости к листу, затем по `PRIORITY`.
- В дереве СМП показываются только корни, у которых реально есть дети в `SMP_ICD10`; исключение — `ALLOWED_ROOT_LEAVES` (`Z51.9`) в `src/lib/constants.ts`.
- Скрытие выполняется мягко: `ICD10.ACTUAL = 0` (`hideIcd10Node`) или `SMP_ICD10.is_active = false` (`hideSmpNode`); `deleteIcd10Subtree` удаляет узел с поддеревом.
- «Сироты» чистятся: после удаления связи `DIAGNOSIS_MEDICATION_TACTIC` проверяется счётчик оставшихся ссылок на `TACTIK`, осиротевшая строка удаляется; аналогично откатывается создание `ATX_AMBULANCE` / `DISEASE_TEMPLATES` при ошибке последующего шага.

## Ассистент и RAG-поиск

Клиент не считает эмбеддинги и не обращается к векторной таблице напрямую: `src/DB/assistant.ts` вызывает `lookupTemplates()` из `src/DB/consultant.ts`, которая инвоцирует Edge Function `supabase_consultant`. Эмбеддинг запроса, поиск и джойн кода МКБ-10 выполняются на стороне Supabase.

Заполнение таблицы эмбеддингов — `scripts/backfill-embeddings.mjs` (GigaChat `POST /v2/oauth` → `POST /v1/embeddings` → RPC `upsert_disease_template_embedding`):

```bash
pnpm backfill:embeddings              # только шаблоны без эмбеддинга
pnpm backfill:embeddings -- --force   # пересчитать всё
pnpm backfill:embeddings -- --limit=5 # пробный прогон
```

Порядок полей, из которых собирается текст (`COMPLAINTS → ANAMNESIS → OBJECTIVELY → LOCAL_STATUS`), зафиксирован в `src/lib/embeddingSource.ts`. Если поменять порядок или модель — нужна полная переиндексация (`--force`).

Размерности векторов GigaChat: `Embeddings` и `Embeddings-2` — 1024, `EmbeddingsGigaR` — 2560. Тип колонки `embedding` и параметры функций `search_disease_templates` / `upsert_disease_template_embedding` должны совпадать с выбранной моделью, иначе векторный поиск упадёт на несовпадении размерности.

Модель в скрипте и в Edge Function обязана быть одной: `<=>` сравнивает векторы одного пространства, иначе похожесть бессмысленна.

## Правила разработки

### Стиль кода

- Импорт файлов всегда с расширением: `import x from "./tree.ts"`, `import C from "./Component.tsx"` (включено `allowImportingTsExtensions`).
- `verbatimModuleSyntax: true` → типы только так: `import type { ... } from ...`.
- Включены `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`, `erasableSyntaxOnly` — не использовать enum/namespace и неиспользуемые переменные.
- ESLint flat config: `js.configs.recommended` + `typescript-eslint/recommended` + `react-hooks` (flat recommended) + `react-refresh/vite`. Отсюда практика: **в файле компонента экспортируем только компоненты**, хуки/контексты/чистые функции выносим в соседний модуль (пример — `toast.ts` / `Toaster.tsx`).
- Именование: компоненты и файлы компонентов — `PascalCase.tsx`; функции и переменные — `camelCase`; константы-наборы — `UPPER_SNAKE_CASE`. Поля БД в коде сохраняются в исходном виде таблицы (`MKB_CODE`, `DOSE_A`, `AMBULANCE_ID`), плоские UI-модели — в camelCase (`MedicationView`).
- Комментарии в коде — на русском, блоки разделяются заголовками `/* ===== РАЗДЕЛ ===== */`; каждый файл начинается с комментария-пути (`// src/DB/icd10Tree.ts`).
- Весь пользовательский текст, названия кнопок и сообщений — на русском.
- Стили: Tailwind-утилиты прямо в JSX для новых/мелких блоков, крупные визуальные сущности (`.call-card*`, `.menu-screen`, `.assistant-*`) живут в `src/index.css`.

### Архитектурные практики

- Никаких запросов к Supabase из компонентов, кроме существующих исключений (проверка сессии, `MedicationEditorModal`) — новые SELECT/INSERT/UPDATE/DELETE добавляются функциями в `src/DB/`.
- Функции слоя данных не бросают исключений в UI: при ошибке пишут `console.error("[имя] error:", error)` и возвращают «пустое» значение (`[]`, `null`, `false`) либо объект `{ ok, error }`. Ошибку пользователь видит через `notify(..., "error")`.
- Мультишаговые записи выполняются последовательными запросами с ручным откатом (удаление созданной строки при неудаче следующего шага) — транзакций PostgREST не используется.
- Правки формы копят в черновиках и применяют одним `handleSave()`, затем перезагружают данные с сервера; патч формируется только из реально изменённых полей.
- Тяжёлые справочники кэшируются в памяти модуля (`parentCache` в `src/DB/diagnosisCard.ts`, `cache` в `src/DB/routes.ts`) и сбрасываются `resetParentCache()` / `clearRoutesCache()`.
- Асинхронные эффекты защищают от «гонки» флагом `alive` или счётчиком `reqIdRef.current`; поиск — дебаунс 300 мс и минимальная длина строки 2 символа (для консультанта и ассистента — 3).
- Любые изменения дерева/карты после сохранения требуют явной перезагрузки затронутой ветки (`reloadRoots`, `reloadChildren`, `reloadMedications`).
- Режим редактирования доступен только аутентифицированному пользователю: перед переходом в правку проверяется `supabase.auth.getSession()`, иначе открывается `EditorLogin`.

### Тесты

Vitest (`vitest.config.ts`, окружение `jsdom`, setup `src/test/setup.ts` с `@testing-library/jest-dom`):

- `src/lib/*.test.ts` — чистые функции;
- `src/hooks/*.test.ts` — `renderHook`;
- `src/DB/*.test.ts` — мок `./supabase.ts` (или соседнего модуля данных);
- `src/components/*.test.tsx`, `src/screens/**/*.test.tsx` — `@testing-library/react`.

Скрипты в `scripts/` под тесты не покрываются и в бандл не попадают.

### Требования к бэкенду

В Supabase должны существовать перечисленные таблицы, RLS-политики на `INSERT/UPDATE/DELETE` для аутентифицированных пользователей (иначе ошибка `42501`), RPC `get_routes`, `upsert_disease_template_embedding`, `search_disease_templates` и Edge Function `supabase_consultant`.

Переменные окружения и настройки Supabase в репозиторий не коммитить (`.env`, каталог `DB/` в `.gitignore`).

## Известные ограничения

- Транзакций нет: сбой на середине сценария сохранения откатывается вручную, но не атомарно.
- `TODO.md` — рабочий backlog продукта; при изменении архитектуры обновляйте его вместе с этим файлом.
- Шрифты подключаются с CDN Figma (`@font-face` в `src/index.css`) — при недоступности CDN срабатывает системный fallback.
