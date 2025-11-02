# Objektiv — мобильное приложение для проверок

Мобильное приложение на React Native + Expo для проведения проверок с динамическими шагами/секциями, офлайн‑режимом и GraphQL.

## 🚀 Ключевые возможности

- Динамические формы (text, select, date, file, checkbox, location)
- Offline‑first: локальный кэш (MMKV), работа без сети, отложенная синхронизация
- GraphQL (Apollo Client), типы генерируются скриптом
- MobX stores и переиспользуемые UI‑компоненты
- Медиа: шифрование, превью/миниатюры, хранение оригиналов, замена фото

## 📋 Требования

- Node.js LTS (рекомендуется 18+)
- npm или yarn
- Expo CLI (`npm i -g @expo/cli`)
- EAS CLI (`npm i -g eas-cli`) — для облачной сборки

## 🛠 Установка и запуск

```bash
git clone <repository-url>
cd objektiv

npm install

# Husky hooks
npm run prepare

# Генерация GraphQL типов
npm run codegen

# Запуск dev-сервера
npm start
```

### Android: локальная сборка APK

- Пакет: `com.objektiv`
```bash
cd android
./gradlew clean
./gradlew assembleDebug
# APK: android/app/build/outputs/apk/debug/
```

## 📱 Скринкасты основных сценариев

- Список проверок: бесконечная прокрутка, pull‑to‑refresh, фильтры по статусу
- Шаг проверки: динамические поля, сохранение значений при переходе на камеру и обратно
- Медиа: съёмка/предпросмотр/замена фото, просмотр в исходном качестве

## 🔁 Offline‑first и список проверок

Список реализован через in‑memory пагинацию поверх локального кэша.

- Источник данных: `ChecksService.getReviews()` → локальный кэш (MMKV) или сеть
- In‑memory пагинация в `ChecksStore`:
  - `allReviews` — полный массив, `reviews` — видимый слайс
  - `pageSize` (по умолчанию 20), `loadMore()`, `hasMore`, `loadingMore`
  - `pullToRefresh()` — мягкая синхронизация (`ChecksService.syncData()`), без очистки кэша
- В `ChecksListScreen`:
  - `FlatList` c `onEndReached`, `ListFooterComponent` (индикатор)
  - `refreshing` + `onRefresh` (pull‑to‑refresh)
  - Оптимизации: `initialNumToRender`, `maxToRenderPerBatch`, `windowSize`, `removeClippedSubviews`, `useCallback` для рендеров

## 🧭 Навигация и шаги проверки

- Если у проверки нет реальных разделов, создаётся «синтетический» раздел `id=0` и открываются шаги напрямую
- Построение секций: `src/services/checks/CheckSectionsService.ts`
- Загрузка шага: `src/services/checks/CheckStepService.ts`

### Сохранение значений полей шага

- Хранилище шага: `CheckStepStore`
- Ключи полей в `formData` — всегда строки (`field.id.toString()`)
- Автосохранение при каждом `setFieldValue()` в MMKV
- При возврате со вложенных экранов значения сохраняются и восстанавливаются:
  - На фокус экрана: `loadFormDataLocally()`
  - На блюр: `saveFormDataLocally()`
  - Защита от лишних перезагрузок: `loadedKey` в сторе

Troubleshooting (формы):
- Если значение не отображается: проверьте логи `[CheckStepScreen.renderField]` и убедитесь, что ключ `field.id` приводится к строке
- Сохранение/загрузка логируются: `[CheckStepStore.setFieldValue]`, `[loadFormDataLocally]`, `[loadStepData]`

## 🖼️ Медиа: фото/предпросмотр/замена

- `MediaManager` шифрует файлы и хранит:
  - Сжатую версию (быстрая работа UI)
  - Оригинал (для просмотра в исходном качестве) — сохраняется и шифруется параллельно
  - Миниатюры (превью) для быстрых списков
- API:
  - `addEncryptedImage`, `replaceEncryptedImage`
  - `getPreviewUri` — миниатюра/превью
  - `getFullResUri` — временный файл для просмотра в исходном качестве
- UI:
  - Тап по миниатюре в `DynamicField` открывает `PhotoPreview` с full‑res URI, при загрузке показывается спиннер
  - В `PhotoPreview` — обновлённая современная панель действий (переснять/сохранить), высокий контраст

## 🎨 Ассеты и Splash

- Конфигурация — `app.config.ts` / `app.json`
- Генерация ассетов: `npm run generate:assets`

## 🧹 Линтинг и качество кода

- ESLint (Expo flat config) — `npm run lint`
- TypeScript — `npx tsc --noEmit`
- Husky + lint‑staged — линт при коммитах

## 🏗 Архитектура

```
src/
├── @types/                # Типы (GraphQL и доменные)
├── components/            # UI и общие компоненты
├── constants/             # Цвета/темы/отступы
├── graphql/               # Apollo Client и операции
├── navigation/            # Стек/роутинг
├── screens/               # Экраны
├── services/              # checks/, auth/, local/, media/, network/
├── store/                 # MobX stores
└── utils/                 # Утилиты (валидация и т.п.)
```

## 📱 Скрипты

```bash
# Разработка
npm start
npm run android
npm run ios

# Сборка
npx expo prebuild
eas build --platform all

# Качество кода
npm run lint
npm run codegen
npm run codegen:watch

# Генерация ассетов
npm run generate:assets
```

## 🔧 Конфигурация и моки

Флаги отладки: `src/config/Debug.ts`
- `USE_MOCK_CHECKS` — моки проверок
- `USE_MOCK_AUTH` — моки авторизации

Моки:
- Проверки: `src/services/checks/mocks/MockChecks.ts`
- Авторизация: `src/services/auth/mocks/MockAuth.ts`

## 📦 Основные зависимости

### Основные
- React Native 0.81.4
- Expo 54.0.13
- React Navigation 7.x
- MobX 6.15.0
- Apollo Client 4.x
- TypeScript 5.9.x

### Инфраструктура
- Expo Secure Store — безопасное хранилище
- MMKV — быстрое локальное хранилище
- react-native-vision-camera — съёмка
- expo-image-manipulator — ресайз/сжатие

## 🚀 Развертывание

### EAS Build
```bash
eas login
eas build:configure
eas build --platform all
```

### Локальная сборка
```bash
npx expo prebuild
npx expo run:android
npx expo run:ios
```

## 🧪 Troubleshooting

```bash
npm run lint
npx tsc --noEmit

# Очистка кэша Metro
npm start -- --clear

# Если при clean падает externalNativeBuildClean*
cd android
./gradlew clean -x :app:externalNativeBuildCleanDebug -x :app:externalNativeBuildCleanRelease
```

## 📄 Лицензия

См. файл `LICENSE`.
