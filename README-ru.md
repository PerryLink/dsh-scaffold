# dsh-scaffold

Общий инструментарий без зависимостей времени выполнения для плагинов PerryLink в DeepSeek Harness: подключаемый `ProviderRegistry<T>` seam, fail-closed шлюзы подтверждения и событий сессии, скрипты механической проверки, общие чистые модули `sanitize`/`pricing`/`judge` и трёхролевой каркас нового плагина.

> **Уведомление о консолидации**: точки входа генерации и проверки объединены в единую CLI **`dsh-dev`** (`dsh-plugin-dev`). Для новых проектов рекомендуется `npx dsh-dev init`; этот репозиторий остаётся общей библиотекой и обратно совместимой точкой входа.

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
**Совместимость**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node.js `^24.22.3 || >=26.13.1` · Лицензия `Apache-2.0`
<!-- /automd:compat -->

## Обзор

`dsh-scaffold` (ранее `@perrylink/dsh-plugin-kit`) объединяет повторяющуюся инфраструктуру DSH-плагинов в один ESM + TypeScript пакет без зависимостей времени выполнения: `ProviderRegistry<T>`, fail-closed шлюзы подтверждения и сессии, чистые функции `sanitize`/`pricing`/`judge`, офлайн-проверку CI и шаблон `template/`.

Инструмент сообщества, не связанный с DeepSeek. Записи `not-run` в `dsh.standards` служат заглушками. Основной репозиторий: `PerryLink/dsh-scaffold`.

## Быстрый старт

1. Добавьте `dsh-scaffold` как зависимость или установите в профиль DSH при необходимости:

```sh
pnpm add dsh-scaffold
dsh plugin --profile web add dsh-scaffold
```

2. Импортируйте нужные подмодули:

```ts
import { ProviderRegistry } from 'dsh-scaffold/seam'
import { applyFailClosed, maybeAppendSessionEvent } from 'dsh-scaffold/gates'
```

3. Запустите встроенную CLI механической проверки:

```sh
node node_modules/dsh-scaffold/lib/verify/cli.js all .
```

## Основные возможности

- **Подключаемый Provider Seam (`dsh-scaffold/seam`)**: обобщённый `ProviderRegistry<T>` для переключения между стандартной реализацией и внешними адаптерами.
- **Шлюзы безопасности (`dsh-scaffold/gates`)**: `applyFailClosed` и `maybeAppendSessionEvent`, отклоняющие действия при отсутствии службы подтверждения.
- **Общие чистые утилиты (`dsh-scaffold/shared`)**: функции `sanitize`, `pricing` и `judge`, используемые в семействе плагинов.
- **Механический валидатор и шаблон (`dsh-scaffold/verify` & `template/`)**: офлайн CI-проверка и стартовый шаблон.

## Принцип работы

![Архитектура четырёх подпутей и пустого patch в dsh-scaffold](docs/assets/dsh-scaffold-flow-v5-light.svg)

`dsh-scaffold` предоставляет четыре независимых экспорта (`seam`, `gates`, `shared`, `verify`) без зависимостей времени выполнения, а все peer-зависимости помечены как `optional: true`. Файл `cordis.patch.yml` намеренно пуст (0 строк), поэтому установка через `dsh plugin add` не регистрирует лишние сервисы.

## Команды, инструменты и интерфейс

| Точка входа | Тип | Описание |
| --- | --- | --- |
| `dsh-scaffold/seam` | Подпуть ESM / TS | Экспортирует `ProviderRegistry<T>` |
| `dsh-scaffold/gates` | Подпуть ESM / TS | Экспортирует `applyFailClosed` и `maybeAppendSessionEvent` |
| `dsh-scaffold/shared` | Подпуть ESM / TS | Экспортирует чистые функции `sanitize`, `pricing` и `judge` |
| `node lib/verify/cli.js all .` | CLI проверки | Запускает полный набор механических CI-проверок репозитория плагина |

## Конфигурация

`dsh-scaffold` содержит намеренно пустой `cordis.patch.yml` (0 строк) и не требует ключей конфигурации профиля. Подробности см. в [docs/configuration.md](docs/configuration.md).

## Границы безопасности, права и ограничения

- **Ноль зависимостей времени выполнения**: пустой блок `dependencies`, без сетевых запросов.
- **Политика fail-closed**: `applyFailClosed` отклоняет чувствительные действия при отсутствии или ошибке службы подтверждения.
- **Только библиотека**: не предоставляет собственных инструментов чата или UI.

## Совместимость

| Требование | Поддерживаемый диапазон |
| --- | --- |
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Формат модулей | ESM + типы TypeScript (`lib/*.d.ts`) |
| Необязательные Peer-зависимости | `@deepseek-ai/cordis`, `@deepseek-ai/dsh-session`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/dsh-user-approval`, `@deepseek-ai/schemastery` |

## Расширения и продвинутое использование

- **Точечный импорт**: подключайте только `dsh-scaffold/gates` или `dsh-scaffold/seam`.
- **Собственные шаблоны**: адаптируйте каталог `template/` под внутренние стандарты команды.
- **Проверка артефактов**: запускайте `pnpm run verify:self-contained` и `pnpm run verify:artifacts` перед публикацией.

## FAQ

**Почему в `cordis.patch.yml` 0 строк плагинов?**
Потому что `dsh-scaffold` — общая библиотека, а не runtime-плагин; пустой patch предотвращает регистрацию лишних сервисов.

**Копировать `template/` напрямую или использовать `dsh-dev`?**
Используйте `npx dsh-dev init` для создания нового плагина и подключайте подпути `dsh-scaffold` как зависимость.

**Можно ли запускать модульные тесты без peer-зависимостей `@deepseek-ai/dsh-*`?**
Да. Все peer-зависимости помечены как `optional: true`, поэтому чистые функции и шлюзы тестируются автономно.

## Экосистема и совместимость

`dsh-scaffold` обеспечивает общий слой seam и шлюзов безопасности в семействе PerryLink совместно с `dsh-plugin-dev`, `dsh-primer` и `dsh-codemod`. Полный каталог см. в [docs/family.md](docs/family.md).

## Разработка и лицензия

```sh
pnpm install
pnpm run check
```

Лицензия [Apache-2.0](LICENSE).
