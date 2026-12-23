# Занятие 11 — Сборка, публикация и подготовка проекта («Студенты»)

Итоговая сборка учебного SPA-приложения **Student Management System** на **Vue 3 + Quasar 2 + Pinia + Vue Router + Axios + JSON Server**, подготовленная к публикации на **GitHub Pages** и защите проекта.

## Материалы к защите

- [`docs/architecture.md`](./docs/architecture.md) — презентация из 5 слайдов с описанием архитектуры (компоненты, store, API-модуль, маршруты, сборка и работа без бэкенда).
- [`docs/defense-qa.md`](./docs/defense-qa.md) — 3 вопроса к защите по теме «Почему вы сделали именно так?» с заготовленными ответами + разбор сценария недоступного сервера.

---

## Быстрый старт (локальная разработка)

Требуется **Node.js >= 22**.

```bash
cd quasar-session-11
npm install
```

1. Запустите локальный REST API (JSON Server на порту `3000`):

```bash
npm run api
```

2. Во втором терминале запустите сервер разработки Quasar:

```bash
npm run dev
```

Учебная учётная запись для входа (`db.json`):
- **Логин:** `teacher`
- **Пароль:** `12345`

---

## Production-сборка и переменные окружения

Адрес API и базовый путь задаются через переменные окружения на этапе сборки (см. `.env.example` и `quasar.config.js`):

```bash
# Сборка со значениями по умолчанию (API_URL=http://localhost:3000, PUBLIC_PATH=./)
npm run build

# Сборка под внешний API
API_URL=https://my-json-server.typicode.com/username/repo npm run build

# Сборка с явным базовым путём (например, для поддиректории репозитория)
PUBLIC_PATH=/WebProgramming/ npm run build
```

Результат сборки попадает в `dist/spa/`:
- `index.html` — точка входа с относительными путями `./assets/...`;
- `assets/*.js`, `assets/*.css` — минифицированные бандлы с хешем содержимого в имени (**cache busting**).

Папка `dist/` исключена в `.gitignore` и пересобирается перед каждой публикацией.

---

## Публикация на GitHub Pages

Рекомендуемый способ через пакет `gh-pages`:

```bash
cd quasar-session-11
npm run deploy
```

Или вручную:

```bash
npm run build
npx gh-pages -d dist/spa
```

После публикации в настройках репозитория на GitHub (**Settings → Pages**) выберите источник **Branch: `gh-pages`**, папка **`/` (root)**.
Опубликованная ссылка: `https://misis-git.github.io/WebProgramming/`

### Поведение без бэкенда (режим демонстрации интерфейса)

Если открыть опубликованную ссылку в режиме инкогнито без локального JSON Server:
- приложение открывается без белого экрана и 404 (благодаря `publicPath: './'` и `createWebHashHistory`);
- неавторизованный переход на `/#/` или `/#/students/1` перенаправляет на `/#/login?redirect=...`;
- доступна страница `/#/about` с описанием архитектуры и переключатель темы (`Светлая` / `Тёмная` / `Авто`);
- при попытке входа выводится понятное сообщение о недоступности сервера (`API_URL`) без ложной блокировки формы;
- при обрыве связи в авторизованной сессии отображается баннер ошибки и офлайн-карточка с кнопкой «Повторить загрузку».

На самой защите полный CRUD демонстрируется с локально запущенным `npm run api` (JSON Server).

---

## Чек-лист готовности к финальному проекту (раздел 7)

| № | Критерий | Статус | Реализация |
|---|---|---|---|
| 1 | CRUD полностью работает через API | Готово | `src/stores/students.js` → `src/api/students.js` → JSON Server (`GET`, `POST`, `PATCH`, `DELETE`) |
| 2 | Состояния загрузки и ошибок показаны пользователю | Готово | Спиннеры `loading`/`saving`, баннер ошибок в `MainLayout.vue`, уведомления `$q.notify`, офлайн-карточки в `IndexPage.vue`/`StudentPage.vue`, баннер ошибок в `LoginPage.vue` |
| 3 | Валидация формы, включая зависимое правило | Готово | 3-шаговый `StudentDialog.vue`: `expelledReason` обязателен при `status === 'expelled'`; `leaveEndDate` обязателен и строго позже `enrollmentDate` при `status === 'leave'` |
| 4 | Вход и защита маршрутов с возвратом | Готово | `Router.beforeEach` с `meta.requiresAuth`, редирект на `/login?redirect=...` и возврат после входа |
| 5 | Адаптивность (мобильный и десктоп) | Готово | 3 режима списка в `StudentsPage.vue` (`q-table` на `md+`, карточки на `sm`, компактный `q-list` на `xs`), адаптивный `q-drawer`, `q-tabs` с `mobile-arrows`, `contracted` степпер |
| 6 | Тёмная тема без потери читаемости | Готово | `useUiStore` (`light` / `dark` / `auto`) + `useLocalStorage` + адаптивные классы в `src/css/app.sass` |
| 7 | `quasar build` без ошибок и готовность к GitHub Pages | Готово | `vueRouterMode: 'hash'`, `publicPath: './'`, `defineEnv.API_URL`, `dist/` в `.gitignore`, скрипт `npm run deploy` |
| 8 | Структура кода (`src/api/`, Pinia, без запросов в компонентах) | Готово | Отдельный модуль `src/api/`, хранилища `students`, `auth`, `ui`; компоненты не импортируют `axios` и `src/api/` |
| 9 | Документация архитектуры и ответы на вопросы защиты | Готово | `docs/architecture.md` (5 слайдов) и `docs/defense-qa.md` (3+ Q&A) |
