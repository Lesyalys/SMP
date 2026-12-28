# Medic — Личный помощник СМП

Однопользовательское SPA для фельдшеров и врачей скорой медицинской помощи. За несколько секунд собирает содержимое вызывной карты по коду МКБ-10: шаблон текста карты (жалобы, анамнез, объективно, локальный статус), препараты с условиями назначения и расчётом дозы, тактики ведения и выписанные рецепты.

Дополнительно — подбор карты по описанию жалоб: чат-ассистент ищет похожие шаблоны в базе через векторный (RAG) поиск на эмбеддингах bge-m3, а найденную карту можно открыть целиком.

## Возможности

| Маршрут        | Экран                                | Назначение                                                                                                    |
| -------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| `/`            | `src/screens/Home.tsx`               | Главное меню: карты СМП, справочники, ассистент                                                               |
| `/call`        | `src/screens/CallCardScreen.tsx`     | Карта вызова: дерево кодов, шаблон, препараты, тактики, рецепты; режимы редактирования                        |
| `/mkb`         | `src/screens/MkbDirectory.tsx`       | Полное справочное дерево МКБ-10 (только просмотр)                                                             |
| `/medications` | `src/screens/AtxDirectoryScreen.tsx` | Справочник препаратов СМП: группы АТХ и препараты, поиск                                                      |
| `/assistant`   | `src/screens/AssistantScreen.tsx`    | Чат-ассистент: подбор карты по жалобам, анамнезу или наименованию; клик по результату открывает готовую карту |
| `/consultant`  | `src/screens/ConsultantScreen.tsx`   | Подбор карты по описанию (список результатов)                                                                 |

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
│   ├── backfill-embeddings.mjs  # заполнение template_embeddings (bge-m3 / GigaChat)
│   └── certs/russian_trusted_root_ca.pem # корневой сертификат Минцифры для GigaChat (не в git)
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
    │   ├── chatStorage.ts   # сохранение диалога в sessionStorage (возврат из карты)
    │   ├── consultant.ts    # результат поиска → узел ICD10 для перехода к карте
    │   ├── embeddingSource.ts # текст шаблона для эмбеддинга
    │   ├── dose.ts          # доза по весу для ампул, статическая для остальных форм
    │   ├── normalize.ts     # строки БД → MedicationView
    │   ├── templateDraft.ts / tacticsDraft.ts / medDraft.ts
    │   ├── tree.ts          # кэш детей, фильтр корней, isKnownLeaf
    │   └── id.ts / number.ts / sets.ts / recipe.ts / clipboard.ts
    ├── DB/                  # весь доступ к данным (только SELECT/INSERT/UPDATE/DELETE)
    │   ├── supabase.ts      # создание клиента, проверка переменных окружения
    │   ├── assistant.ts     # askAssistant — подбор карт для чата ассистента
    │   ├── consultant.ts    # bge-m3 → search_disease_templates → SMP_ICD10/ICD10
    │   ├── templates.ts     # DISEASE_TEMPLATES + карточка SMP_ICD10
    │   ├── diagnosisCard.ts # сборка карты по цепочке предков (parentCache)
    │   ├── tactics.ts       # TACTIK / DIAGNOSIS_MEDICATION_TACTIC, чистка «сирот»
    │   ├── medications.ts   # ATX_AMBULANCE + привязка препаратов к диагнозу
    │   ├── saveMedications.ts / saveDiagnosisCard.ts # сценарии сохранения
    │   ├── icd10Tree.ts / smpTree.ts  # деревья кодов (только чтение)
    │   ├── routes.ts        # кэш путей введения через RPC get_routes
    │   └── session.ts       # hasActiveSession()
    ├── hooks/               # состояние и сценарии экранов
    │   ├── useAssistantChat.ts   # чат ассистента (диалог переживает переход к карте)
    │   ├── useConsultantSearch.ts # подбор карт консультанта
    │   ├── useDiagnosisCard.ts   # выбор кода, шаблон, препараты, тактики
    │   ├── useCardSave.ts / useCallCardEditor.ts
    │   ├── useTemplateDraft.ts / useTacticsDrafts.ts / useMedDrafts.ts
    │   ├── useMkbTree.ts / useSmpTree.ts / useDebouncedSearch.ts
    │   └── useEditorAuth.ts / useCopyToClipboard.ts / useAtxPicker.ts
    ├── components/          # переиспользуемые UI (каждый ≤ 100 строк)
    │   ├── ui/ layout/ fields/ tree/ medications/ tactics/ templates/ recipes/
    │   ├── HomeSelectBtn.tsx     # кнопка главного меню (+ вариант assistant)
    │   ├── toast.ts / Toaster.tsx
    ├── screens/             # экраны (тонкие: хуки + компоненты)
    │   ├── Home.tsx, EditorLogin.tsx, AssistantScreen.tsx, ConsultantScreen.tsx
    │   ├── CallCardScreen.tsx + call-card/   # секции карты
    │   ├── MkbDirectory.tsx, AtxDirectoryScreen.tsx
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

# эмбеддинги запросов ассистента/консультанта (необязательно — есть значения по умолчанию)
VITE_EMBEDDING_API_URL=https://lamhieu-lightweight-embeddings.hf.space/v1/embeddings
# резервные адреса той же модели через запятую (пустая строка отключает резерв)
VITE_EMBEDDING_FALLBACK_URLS=https://kairavaclfe-lightweight-embeddings.hf.space/v1/embeddings
VITE_EMBEDDING_MODEL=bge-m3

# только для скрипта заполнения эмбеддингов (в бандл не попадает)
EMBEDDING_PROVIDER=bge            # bge (по умолчанию) | gigachat
EMBEDDING_MODEL=bge-m3            # для bge; у GigaChat — GIGACHAT_MODEL
EMBEDDING_API_URL=https://lamhieu-lightweight-embeddings.hf.space/v1/embeddings
# EMBEDDING_API_KEY=<Bearer-токен сервиса эмбеддингов, если требуется>
EMBEDDING_BATCH=8
# EMBEDDING_MAX_CHARS=1800        # обрезка текста; по умолчанию bge — без обрезки, GigaChat — 1800
# SUPABASE_SERVICE_ROLE_KEY=<ключ service_role, если RLS не пускает anon на запись>

# GigaChat (только при EMBEDDING_PROVIDER=gigachat)
GIGACHAT_AUTHORIZATION_KEY=<ключ авторизации GigaChat>
GIGACHAT_SCOPE=GIGACHAT_API_PERS
GIGACHAT_MODEL=Embeddings-2
GIGACHAT_API_URL=https://api.giga.chat
GIGACHAT_OAUTH_URL=https://ngw.devices.sberbank.ru:9443/api/v2
# GIGACHAT_CA_CERT=<путь к корневому сертификату Минцифры; по умолчанию scripts/certs/russian_trusted_root_ca.pem>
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

| Таблица                       | Роль                                                      | Поля, используемые в коде                                                                                                     |
| ----------------------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `ICD10`                       | Полное справочное дерево МКБ-10                           | `ID`, `MKB_CODE`, `MKB_NAME`, `ID_PARENT` (**строка**), `REC_CODE` (иерархический путь вида `1001J039`), `ACTUAL` (1 — виден) |
| `SMP_ICD10`                   | Подмножество кодов, используемых в СМП                    | `id`, `icd10_id`, `is_active`, `note`, `DISEASE_TEMPLATES_ID`                                                                 |
| `DISEASE_TEMPLATES`           | Шаблон текста карты                                       | `ID`, `COMPLAINTS`, `ANAMNESIS`, `OBJECTIVELY`, `LOCAL_STATUS`                                                                |
| `ATX_AMBULANCE`               | Препараты и группы АТХ (`LEVEL` 1 — группа, 2 — препарат) | `ID`, `NAME`, `UNIT`, `CONTENT`, `RECIPE`, `RECOMMENDATIONS`, `ATX_ID`, `PARENT_RECID`, `LEVEL`                               |
| `АТХ`                         | Справочник МНН (имя таблицы на кириллице)                 | `RECID`, `ATC_CODE`, `ATC_NAME`, `ATC_NAME_ENG`                                                                               |
| `TACTIK`                      | Условия/параметры назначения препарата                    | `ID`, `ROUTES`, `CONDITION`, `DOSE_A` (взрослый), `DOSE_C` (ребёнок), `PRIORITY`                                              |
| `DIAGNOSIS_MEDICATION_TACTIC` | Связка «диагноз ↔ препарат ↔ тактика»                     | `ID`, `ICD10_ID`, `AMBULANCE_ID`, `TACTIK_ID`, `TACTIK_TEXT`                                                                  |
| `template_embeddings`         | Векторы шаблонов для RAG-поиска                           | `template_id`, `embedding vector(1024)`, `content`, `updated_at`                                                              |

Дополнительно на стороне Supabase:

- RPC `get_routes` — список путей введения (`src/DB/routes.ts`);
- RPC `search_disease_templates(query_embedding, match_threshold, match_count)` — векторный поиск по `template_embeddings` с джойном `DISEASE_TEMPLATES` (возвращает `template_id`, `similarity`, тексты шаблона);
- Auth (email + пароль) через `supabase.auth.signInWithPassword` — требуется для записи в базу (`src/screens/EditorLogin.tsx`).

Важные семантические правила:

- Карта диагноза строится **по цепочке предков** кода: `fetchDiagnosisCard` собирает `ID → ID_PARENT` (до 15 уровней) и подтягивает записи со всех уровней, сортируя сначала по близости к листу, затем по `PRIORITY`.
- В дереве СМП показываются только корни, у которых реально есть дети в `SMP_ICD10`; исключение — `ALLOWED_ROOT_LEAVES` (`Z51.9`) в `src/lib/constants.ts`.
- Дерево кодов в приложении доступно только на чтение: `ICD10.ACTUAL` и `SMP_ICD10.is_active` фильтруют выборки, изменения справочника вносятся на стороне БД.
- «Сироты» чистятся: после удаления связи `DIAGNOSIS_MEDICATION_TACTIC` проверяется счётчик оставшихся ссылок на `TACTIK`, осиротевшая строка удаляется; аналогично откатывается создание `ATX_AMBULANCE` / `DISEASE_TEMPLATES` при ошибке последующего шага.

## Ассистент и RAG-поиск

Поиск карт выполняет `lookupTemplates()` из `src/DB/consultant.ts` (его вызывают и `src/DB/assistant.ts`, и `useConsultantSearch`):

1. клиент считает эмбеддинг текста запроса моделью **bge-m3** через открытый сервис `POST https://lamhieu-lightweight-embeddings.hf.space/v1/embeddings` (вектор 1024);
2. вызывает RPC `search_disease_templates(query_embedding, match_threshold, match_count)` по таблице `template_embeddings` (порог `MATCH_THRESHOLD = 0.5`, лимит `MATCH_COUNT = 10`);
3. подтягивает код и название МКБ-10 найденных шаблонов из `SMP_ICD10` → `ICD10` (`is_active = true`), включая `ID_PARENT` и `REC_CODE`.

`lookupTemplates()` возвращает `{ ok, results, error? }` (`ConsultantLookup`) — экраны различают «ничего не найдено» и сбой; `findTemplates()` — обёртка, возвращающая только список; `askAssistant()` (`src/DB/assistant.ts`) формирует текст ответа чата («Найдено совпадений: N» / «Похожих карт не найдено…») и передаёт результаты в `ChatMessage`.

Каждый результат в чате — кликабельная карточка: код, название, процент похожести (`similarityPercent`) и фрагменты (жалобы, анамнез, объективно, локальный статус). Клик по карточке открывает готовую карту на `/call` (`toIcd10Item` из `src/lib/consultant.ts` передаёт узел `Icd10Item` в `location.state.initialSelected`); без привязки к коду МКБ-10 карточка недоступна для перехода.

Диалог сохраняется в `sessionStorage` (`src/lib/chatStorage.ts`), поэтому при возврате назад из карты переписка и все найденные карты остаются на месте — можно открыть другую. «Новый диалог» очищает хранилище.

Эмбеддинг запроса и эмбеддинги таблицы должны быть одной моделью — сейчас это bge-m3. Edge Function для поиска больше не используется.

Открытый сервис эмбеддингов может временно отдавать `503 service temporarily overloaded` (адаптивный load-shedder: при памяти ≥ 88 % анонимные запросы отбрасываются, в ответе есть `Retry-After`). Клиент делает до 5 попыток, быстро переключаясь на резервный адрес из `VITE_EMBEDDING_FALLBACK_URLS` (по умолчанию — тот же bge-m3 на `kairavaclfe-lightweight-embeddings.hf.space`), а при одном адресе соблюдает `Retry-After` и экспоненциальную паузу; таймаут одной попытки — 30 с. При неудаче пользователь видит «Сервис эмбеддингов перегружен».

Заполнение таблицы эмбеддингов — `scripts/backfill-embeddings.mjs` (по умолчанию bge-m3: `POST /v1/embeddings` → upsert в `template_embeddings` по `template_id`; для `EMBEDDING_PROVIDER=gigachat` — OAuth на `ngw.devices.sberbank.ru:9443/api/v2/oauth` → `POST https://api.giga.chat/v1/embeddings`):

```bash
pnpm backfill:embeddings              # только шаблоны без эмбеддинга
pnpm backfill:embeddings -- --force   # пересчитать всё
pnpm backfill:embeddings -- --limit=5 # пробный прогон
```

Порядок полей, из которых собирается текст (`COMPLAINTS → ANAMNESIS → OBJECTIVELY → LOCAL_STATUS`), зафиксирован в `src/lib/embeddingSource.ts`. Если поменять порядок или модель — нужна полная переиндексация (`--force`).

Размерности векторов: `bge-m3` — 1024, `Embeddings` / `Embeddings-2` — 1024, `EmbeddingsGigaR` — 2560. Тип колонки `embedding` и параметры функции `search_disease_templates` должны совпадать с выбранной моделью, иначе векторный поиск упадёт на несовпадении размерности.

Модель в скрипте и в клиенте (`src/DB/consultant.ts`) обязана быть одной: `<=>` сравнивает векторы одного пространства, иначе похожесть бессмысленна.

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
- Любые изменения карты после сохранения требуют явной перезагрузки данных (`reloadMedications`).
- Режим редактирования карты доступен только аутентифицированному пользователю: перед переходом в правку проверяется `supabase.auth.getSession()`, иначе открывается `EditorLogin`.

### Тесты

Vitest (`vitest.config.ts`, окружение `jsdom`, setup `src/test/setup.ts` с `@testing-library/jest-dom`):

- `src/lib/*.test.ts` — чистые функции;
- `src/hooks/*.test.ts` — `renderHook`;
- `src/DB/*.test.ts` — мок `./supabase.ts` (или соседнего модуля данных);
- `src/components/*.test.tsx`, `src/screens/**/*.test.tsx` — `@testing-library/react`.

Скрипты в `scripts/` под тесты не покрываются и в бандл не попадают.

### Требования к бэкенду

В Supabase должны существовать перечисленные таблицы, RLS-политики на `INSERT/UPDATE/DELETE` для аутентифицированных пользователей (иначе ошибка `42501`), RPC `get_routes` и `search_disease_templates`.

Переменные окружения и настройки Supabase в репозиторий не коммитить (`.env`, каталог `DB/` в `.gitignore`).

## Известные ограничения

- Транзакций нет: сбой на середине сценария сохранения откатывается вручную, но не атомарно.
- Эмбеддинг запроса считается внешним публичным сервисом (HF Space): возможны `503` при перегрузке, есть ретраи и резервный адрес; для стабильной работы лучше свой инстанс bge-m3 через `VITE_EMBEDDING_API_URL`.
- Диалог ассистента хранится в `sessionStorage` — переживает переходы по приложению и перезагрузку вкладки, но не закрытие вкладки/браузера.
- `TODO.md` — рабочий backlog продукта; при изменении архитектуры обновляйте его вместе с этим файлом.
- Шрифты подключаются с CDN Figma (`@font-face` в `src/index.css`) — при недоступности CDN срабатывает системный fallback.
