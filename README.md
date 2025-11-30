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

## 🐛 Отладка (Debugging)

### Способ 1: Chrome DevTools через VS Code (рекомендуется)

1. **Запуск приложения**:
   ```bash
   # В первом терминале - запустите Metro bundler
   npm start
   
   # Во втором терминале - запустите Android приложение
   npm run android
   ```

2. **Включите Remote Debugging**:
   - На эмуляторе: нажмите `Ctrl + M` (или `Cmd + M` на Mac)
   - На физическом устройстве: встряхните устройство или выполните:
     ```bash
     adb shell input keyevent 82
     ```
   - В меню выберите **"Debug"** или **"Debug JS Remotely"**
   - Это откроет Chrome DevTools автоматически

3. **Подключение VS Code**:
   - В VS Code нажмите **F5** или перейдите в "Run and Debug" (Ctrl+Shift+D)
   - Выберите конфигурацию **"Debug Android (Chrome DevTools)"**
   - Нажмите "Start Debugging"
   - VS Code подключится к Chrome DevTools

4. **Использование брейкпоинтов**:
   - Поставьте брейкпоинт: кликните слева от номера строки в VS Code (красная точка)
   - В коде можно также использовать `debugger;`:
     ```typescript
     const handleSubmit = () => {
       debugger; // Выполнение остановится здесь
       console.log("This will execute after breakpoint");
     };
     ```
   - Когда выполнение дойдёт до брейкпоинта, VS Code остановится
   - Используйте панель управления:
     - **F10** (Step Over) - шаг через строку
     - **F11** (Step Into) - войти в функцию
     - **Shift+F11** (Step Out) - выйти из функции
     - **F5** (Continue) - продолжить выполнение
   - В панели "Variables" видите все переменные и их значения
   - В "Watch" можете добавить выражения для отслеживания (например: `user.name`, `items.length`)
   - В "Call Stack" видите цепочку вызовов функций

### Способ 2: Прямое использование Chrome DevTools

1. **Запустите приложение** и включите Remote Debugging (как в Способе 1, шаг 2)
2. **Откройте Chrome** и перейдите на `chrome://inspect`
3. Найдите ваше приложение и нажмите **"inspect"**
4. В Chrome DevTools:
   - Перейдите на вкладку **"Sources"**
   - Найдите ваш файл (Ctrl+P для поиска)
   - Поставьте брейкпоинт кликом слева от номера строки
   - Используйте кнопки управления выполнением или горячие клавиши

### Способ 3: React Native Debugger (standalone приложение)

1. **Установите React Native Debugger**:
   - Скачайте с [GitHub](https://github.com/jhen0409/react-native-debugger/releases)
   - Или через Chocolatey: `choco install react-native-debugger`

2. **Запуск**:
   - Запустите React Native Debugger
   - Включите Remote Debugging в приложении (как в Способе 1, шаг 2)
   - Debugger автоматически подключится

3. **Использование**:
   - Интерфейс похож на Chrome DevTools, но оптимизирован для React Native
   - Поддерживает Redux DevTools и React DevTools
   - Брейкпоинты работают так же, как в Chrome DevTools

### Советы по отладке

- **Source Maps**: Убедитесь, что source maps включены (уже в конфигурации)
- **Hot Reload**: После изменения кода приложение автоматически перезагрузится
- **Console.log**: Для быстрой проверки используйте `console.log()`, логи видны в терминале Metro или Chrome DevTools
- **React Native Debugger**: Для расширенных возможностей установите standalone приложение [React Native Debugger](https://github.com/jhen0409/react-native-debugger)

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
