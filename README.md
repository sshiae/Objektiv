# Objektiv - Мобильное приложение для проверок

Мобильное приложение для проведения проверок с динамическими формами, построенное на React Native и Expo.

## 🚀 Особенности

- **Динамические формы** - Гибкая система полей с различными типами (текст, выбор, файлы, дата, местоположение)
- **Управление состоянием** - MobX для реактивного управления состоянием
- **Навигация** - React Navigation с защищенными маршрутами
- **Типизация** - Полная поддержка TypeScript
- **UI компоненты** - Переиспользуемая библиотека компонентов
- **Валидация** - Встроенная валидация полей с регулярными выражениями
- **GraphQL** - Интеграция с GraphQL API
- **Офлайн поддержка** - Локальное хранение данных

## 📋 Требования

- **Node.js** LTS (рекомендуется 18+)
- **npm** или **yarn**
- **Expo CLI** (`npm install -g @expo/cli`)
- **EAS CLI** (`npm install -g eas-cli`) - для сборки
- **VS Code** (рекомендуется)

## 🛠 Установка и запуск

```bash
# Клонирование репозитория
git clone <repository-url>
cd objektiv

# Установка зависимостей
npm install

# Подготовка husky hooks
npm run prepare

# Генерация GraphQL типов
npm run codegen

# Запуск в режиме разработки
npm start
```

## 📱 Доступные команды

```bash
# Разработка
npm start              # Запуск Expo dev server
npm run android        # Запуск на Android
npm run ios           # Запуск на iOS
npm run web           # Запуск веб-версии

# Сборка
npm run prebuild      # Подготовка нативных файлов
eas build --platform all  # Сборка через EAS

# Качество кода
npm run lint          # ESLint проверка
npm run codegen       # Генерация GraphQL типов
npm run codegen:watch # Автоматическая генерация типов

# Очистка
rm -rf node_modules/ package-lock.json && npm install
```

## 🏗 Архитектура проекта

```
src/
├── @types/           # TypeScript типы
│   └── graphql/     # GraphQL схемы и типы
├── components/       # Переиспользуемые компоненты
│   ├── DynamicFields/ # Динамические поля форм
│   └── UI/          # UI компоненты (Button, Input, Text, etc.)
├── constants/        # Константы (цвета, размеры, стили)
├── data/            # Моковые данные для разработки
├── graphql/         # GraphQL клиент и операции
├── navigation/      # Навигация и маршруты
├── screens/         # Экраны приложения
├── services/        # Сервисы (API, хранилище)
├── store/           # MobX stores
├── utils/           # Утилиты и хелперы
└── types/           # Общие типы
```

## 📱 Основные экраны

- **LoginScreen** - Авторизация пользователя
- **MainScreen** - Главный экран приложения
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

Создайте файл `.env` в корне проекта:

```env
API_URL=https://your-api-url.com
GRAPHQL_URL=https://your-graphql-endpoint.com/graphql
SENTRY_DSN=your-sentry-dsn
POSTHOG_KEY=your-posthog-key
AMPLITUDE_KEY=your-amplitude-key
S3_BUCKET=your-s3-bucket
EAS_PROJECT_ID=your-eas-project-id
```

### GraphQL Codegen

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
- **Expo** ~54.0.9
- **React Navigation** 7.x
- **MobX** 6.15.0
- **Apollo Client** 4.0.0
- **TypeScript** 5.9.2

### UI и навигация
- **React Native Safe Area Context**
- **React Native Gesture Handler**
- **React Native Reanimated**
- **React Native Screens**

### Утилиты
- **React Hook Form** - Управление формами
- **AsyncStorage** - Локальное хранилище
- **Expo Secure Store** - Безопасное хранилище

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
npm run prebuild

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