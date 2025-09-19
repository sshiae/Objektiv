# Мобильное приложение

## Требования

* Node.js LTS (рекомендую 18+)
* npm или yarn
* Expo CLI (`npm install -g expo-cli`) — если используете Expo managed
* EAS CLI (`npm install -g eas-cli`) — при использовании нативных модулей / сборок
* VS Code (рекомендуется)

## Быстрый старт (в корне проекта)

```bash
# установить зависимости
npm ci                # или: yarn install

# подготовить husky (hooks)
npm run prepare       # вызывает `husky install`

# генерировать GraphQL типы (если настроено)
npm run codegen       # или: yarn codegen

# запустить приложение (dev)
npm run start         # или: expo start
```

## Полезные скрипты (package.json)

* `start` — dev server / expo
* `build:eas` — сборка через EAS
* `prebuild` — `expo prebuild` (если нужно)
* `codegen` — graphql-codegen
* `lint` — eslint
* `typecheck` — `tsc --noEmit`
* `test` — jest
* `format` — prettier

## Переменные окружения

Создайте `.env` в корне и заполните актуальными значениями в CI / локально:

```
API_URL=
GRAPHQL_URL=
SENTRY_DSN=
POSTHOG_KEY=
AMPLITUDE_KEY=
S3_BUCKET=
EAS_PROJECT_ID=
```

## Структура

```
/src
  /app       — точка входа, bootstrap, провайдеры
  /features  — доменные модули (по фичам)
  /shared    — UI, хуки, утилиты
  /services  — адаптеры SDK/API (analytics, uploads, auth)
  /camera    — capture + exif + photo-validators
  /db        — локальная БД, миграции, модели
  /sync      — очередь, синхронизация, uploader
  /graphql   — client, operations, codegen
  /config    — env, константы, feature flags
```

## Отладка и тесты

* Unit: `npm run test` (Jest + @testing-library/react-native).

## Полезные команды (сборка/чистка)

```bash
# очистка
rm -rf node_modules/ package-lock.json && npm ci

# prebuild + EAS build
npm run prebuild
eas build --platform all
```
