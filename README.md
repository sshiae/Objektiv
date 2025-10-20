# Objektiv — мобильное приложение для проверок

Мобильное приложение на React Native + Expo для проведения проверок с динамическими шагами/секциями, офлайн-режимом и GraphQL.

## 🚀 Ключевые возможности

- Динамические формы (текст, селекты, дата, файлы, гео)
- Моки для быстрой проверки логики (проверки и авторизация)
- Офлайн-режим (MMKV + кэширование, отложенная синхронизация)
- GraphQL (Apollo Client)
- MobX stores и переиспользуемые UI-компоненты

## 📋 Требования

- Node.js LTS (рекомендуется 18+)
- npm или yarn
- Expo CLI (`npm i -g @expo/cli`)
- EAS CLI (`npm i -g eas-cli`) — для облачной сборки

## 🛠 Установка и запуск

```bash
git clone <repository-url>
cd objektiv

# Установка зависимостей
npm install

# Подготовка husky hooks
npm run prepare        # husky hooks

# Генерация GraphQL типов
npm run codegen        # GraphQL типы

# Запуск в режиме разработки
npm start              # Expo dev server
```

### Android: пакет и локальная сборка

- Пакет приложения: `com.objektiv`
- APK локально:
```bash
cd android
./gradlew clean
./gradlew assembleDebug
```
APK: `android/app/build/outputs/apk/debug/`.

## 📱 Скрипты

```bash
# Разработка
npm start
npm run android
npm run ios
npm run web

# Сборка
npx expo prebuild
eas build --platform all

# Качество кода
npm run lint
npm run codegen
npm run codegen:watch

# Генерация ассетов (иконки, splash, iOS AppIcon)
npm run generate:assets

# Очистка
rm -rf node_modules/ package-lock.json && npm install
```

## 🎨 Ассеты и Splash

- Конфигурация иконок и сплэша задаётся в `app.config.ts`/`app.json`.
- Показ/скрытие сплэша управляется через `expo-splash-screen` в `App.tsx`.

### Генерация ассетов

Скрипт создаёт:
- `assets/images/icon.png` — основная иконка
- `assets/images/splash-icon.png` — изображение для сплэша
- `assets/images/android-icon-foreground.png`, `android-icon-background.png`, `android-icon-monochrome.png` — адаптивные иконки Android
- `assets/ios/AppIcon.appiconset/*` — полный набор иконок iOS + `Contents.json`

Команды:
```bash
# Автогенерация (процедурный логотип, кладётся в assets/source/logo.png)
node scripts/generate-assets.js --auto

# Или с вашей картинкой (желательно квадрат >= 1024px)
node scripts/generate-assets.js ./assets/source/logo.png
```

После обновления ассетов для подстановки в нативные каталоги выполните сборку:
```bash
# Android
npm run android
# при необходимости принудительно пересобрать ресурсы
npx expo prebuild -p android --clean && npm run android
```

Цвет фона сплэша меняется в `app.config.ts`/`app.json` (`splash.backgroundColor`) и в скрипте `scripts/generate-assets.js` (константа `SPLASH.background`).

## 🧹 Линтинг и настройка ESLint

- Проект использует конфигурацию Expo (flat) и настраивает Node-глобалы для скриптов в `eslint.config.js`:
  - файлы `scripts/**/*.js` работают с `__dirname`, `require`, и т.п.
- Запуск проверки: `npm run lint`

## 🏗 Архитектура

```
src/
├── @types/                # Типы (GraphQL и доменные)
├── components/            # Общие компоненты (UI, провайдеры)
├── constants/             # Цвета/темы/отступы
├── graphql/               # Apollo Client и операции
├── navigation/            # Стек/роутинг/guards
├── screens/               # Экраны (список, секции, шаг, завершение)
├── services/              # checks/, auth/, local/, network/
├── store/                 # MobX stores
└── utils/                 # Утилиты (DevTools, валидация и т.п.)
```

## 📱 Основные экраны

- **LoginScreen** - Авторизация пользователя
- **ChecksListScreen** - Список проверок с фильтрацией
- **CheckSectionsScreen** - Секции конкретной проверки
- **CheckStepScreen** - Выполнение шага проверки
- **CheckCompletionScreen** - Завершение проверки

## 🧩 Компоненты

### UI Компоненты
- **Text** - Текстовые компоненты с вариантами (h1, h2, body, caption)
- **Button** - Кнопки с различными стилями
- **Input** - Поля ввода с валидацией
- **Card** - Карточки для группировки контента
- **Alert** - Уведомления (error, info, warning, success)
- **Calendar** - Календарь для выбора дат
- **SafeAreaWrapper** - Обертка для безопасных областей

### Динамические поля
- **DynamicField** - Универсальный компонент для различных типов полей:
  - `string` - Однострочный текст
  - `text` - Многострочный текст
  - `select` - Выбор из списка (одиночный/множественный)
  - `checkbox` - Чекбокс
  - `date` - Выбор даты
  - `file` - Загрузка файлов (фото/видео)
  - `location` - Получение местоположения

## 🗃 Управление состоянием

Приложение использует **MobX** для управления состоянием:

- **AuthStore** - Аутентификация пользователя
- **ChecksStore** - Список проверок
- **CheckSectionsStore** - Секции проверки
- **CheckStepStore** - Данные шага проверки
- **CheckCompletionStore** - Завершение проверки

## 🔧 Конфигурация

### Переменные окружения

По умолчанию приложение не требует переменных окружения для запуска.

Опционально для генерации типов GraphQL можно указать `GRAPHQL_URL` (используется только в `codegen.js`). В рантайме адрес GraphQL задан в `src/graphql/ApolloClient.ts`.

Пример `.env` (по желанию):
```env
GRAPHQL_URL=https://your-graphql-endpoint.com/graphql
```

### GraphQL Codegen

### Режимы разработки и моки

В проекте есть DevTools и флаги отладки в `src/config/Debug.ts`:

- `USE_MOCK_CHECKS`: моки для проверок (список/детали, секции/шаги)
- `USE_MOCK_AUTH`: моки для авторизации

DevTools инициализируются в дев-режиме; доступны команды в консоли:
```js
// Включить/выключить моки проверок
window.__DEBUG_TOOLS__.setMockChecks(true)
window.__DEBUG_TOOLS__.toggleMockChecks()

// Включить/выключить моки авторизации
window.__DEBUG_TOOLS__.setMockAuth(true)
window.__DEBUG_TOOLS__.toggleMockAuth()

// Просмотреть текущую конфигурацию
window.__DEBUG_TOOLS__.getDebugConfig()
```

Мок-данные:
- Проверки: `src/services/checks/mocks/MockChecks.ts`
  - Плоский шаблон (без разделов)
  - Шаблон с разделами (родительские + дочерние шаги)
- Авторизация: `src/services/auth/mocks/MockAuth.ts`
  - Пользователи: `user1/Passw0rd!`, `user2/Passw0rd!`

Важно: при отключении флагов всё работает в штатном режиме (сетевые вызовы).

Конфигурация в `codegen.js`:
- Автоматическая генерация TypeScript типов
- Операции Apollo Client
- Схемы GraphQL

## 🎨 Дизайн система

### Цвета
- **Primary** - Основной цвет бренда
- **Secondary** - Вторичный цвет
- **Error** - Цвет ошибок
- **Success** - Цвет успеха
- **Warning** - Цвет предупреждений
- **Text** - Цвета текста (primary, secondary)

### Размеры и отступы
- **Spacing** - Стандартизированные отступы (xs, sm, md, lg, xl, xxl, xxxl)
- **BorderRadius** - Радиусы скругления
- **Shadows** - Тени для элементов

## 🧪 Тестирование

```bash
# Запуск тестов (когда настроено)
npm test

# Проверка типов
npx tsc --noEmit

# Линтинг
npm run lint
```

## 📦 Основные зависимости

### Основные
- **React Native** 0.81.4
- **Expo** 54.0.13
- **React Navigation** 7.x
- **MobX** 6.15.0
- **Apollo Client** 4.x
- **TypeScript** 5.9.x

### UI и навигация
- **React Native Safe Area Context**
- **React Native Gesture Handler**
- **React Native Reanimated**
- **React Native Screens**

### Утилиты
- **React Hook Form** - Управление формами
- **Expo Secure Store** - Безопасное хранилище
- **MMKV** - Быстрое локальное хранилище

## 🚀 Развертывание

### EAS Build
```bash
# Настройка EAS
eas login
eas build:configure

# Сборка для всех платформ
eas build --platform all

# Сборка для конкретной платформы
eas build --platform android
eas build --platform ios
```

### Локальная сборка
```bash
# Подготовка нативных файлов
npx expo prebuild

# Сборка Android
npx expo run:android

# Сборка iOS
npx expo run:ios
```

## 🤝 Разработка

### Git Hooks
Проект настроен с **Husky** и **lint-staged**:
- Автоматический линтинг при коммите
- Форматирование кода с Prettier
- Проверка типов TypeScript

### Code Style
- **ESLint** с конфигурацией Expo
- **Prettier** для форматирования
- **TypeScript** для типизации

## 📄 Лицензия

Проект использует лицензию, указанную в файле `LICENSE`.

## 🆘 Поддержка

При возникновении проблем:
1. Проверьте [Issues](../../issues) на GitHub
2. Убедитесь, что все зависимости установлены
3. Проверьте переменные окружения
4. Очистите кэш: `npm start -- --clear`

## 🧭 Навигация и синтетический раздел
- Если у проверки нет реальных разделов, создаётся синтетический раздел с ID `0` (скрытый для пользователя) — сразу открываются шаги.
- Построение секций: `services/checks/CheckSectionsService.ts`
- Загрузка шага: `services/checks/CheckStepService.ts` (учитывает `sectionId=0`)

## 🧪 Линтинг / Типы / Troubleshooting
```bash
npm run lint
npx tsc --noEmit

# Если при clean падает externalNativeBuildClean*
cd android
./gradlew clean -x :app:externalNativeBuildCleanDebug -x :app:externalNativeBuildCleanRelease
```
