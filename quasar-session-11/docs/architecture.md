# Архитектура проекта «Student Management System»

Презентация для защиты итогового проекта (5 слайдов).

---

## Слайд 1. Назначение и стек технологий

**Student Management System** — одностраничное веб-приложение (SPA) для учёта студентов, просмотра статистики успеваемости и управления учебными статусами.

- **Фреймворк:** Vue 3 (`<script setup>`, Composition API)
- **UI-библиотека:** Quasar 2 (Material Design, адаптивная сетка, тёмная тема, `Dialog`, `Notify`, `Dark`)
- **Управление состоянием:** Pinia (`students`, `auth`, `ui`)
- **Маршрутизация:** Vue Router 5 в режиме `createWebHashHistory`
- **Сетевой слой:** Axios (`src/api/`) + JSON Server (`db.json`)
- **Сборка и хостинг:** `@quasar/app-vite` (Vite/Rolldown) → статический бандл `dist/spa` → GitHub Pages

---

## Слайд 2. Общая архитектура и поток данных

Компоненты никогда не обращаются к серверу напрямую — все запросы проходят строго через Pinia-хранилища и выделенный API-модуль:

```mermaid
flowchart LR
  UI["Страницы и компоненты\n(LoginPage, IndexPage,\nStudentsPage, StudentPage,\nStudentDialog)"]
  Stores["Pinia Stores\n(useStudentsStore,\nuseAuthStore, useUiStore)"]
  API["API-модуль src/api/\n(index.js, students.js, auth.js)"]
  Backend["REST API\n(JSON Server / API_URL)"]
  LS["localStorage\n(useLocalStorage)"]

  UI -->|"actions / storeToRefs"| Stores
  Stores -->|"HTTP (Axios)"| API
  API -->|"GET / POST / PATCH / DELETE"| Backend
  Stores -->|"auth-user, theme-mode"| LS
```

- **Однонаправленный поток данных:** UI вызывает action в store → store обращается к `src/api/` → обновляет реактивное состояние (`students`, `loading`, `saving`, `error`) → UI автоматически перерисовывается.
- **Компонент формы (`StudentDialog.vue`)** работает по принципу *props down, events up*: принимает `:student`, `:saving`, `v-model` и эмитит `@save`, не зная о store и API.

---

## Слайд 3. Маршруты, лейаут и компоненты

### Маршруты (`src/router/routes.js`, `src/router/index.js`)

| Маршрут (`hash`) | Страница | Защита (`requiresAuth`) | Назначение |
|---|---|---|---|
| `/#/` | `IndexPage.vue` | Да | Сводка статистики (всего, средний балл, сдали/не сдали, лучший студент) |
| `/#/students` | `StudentsPage.vue` | Да | Полный CRUD, поиск, сортировка, пагинация, массовое удаление |
| `/#/students/:id` | `StudentPage.vue` | Да | Карточка студента с вкладками (`?tab=info\|grades\|history`) и повышением оценки `+5` |
| `/#/login` | `LoginPage.vue` | Нет (редирект при входе) | Вход в систему, защита от перебора пароля, возврат по `?redirect=...` |
| `/#/about` | `AboutPage.vue` | Нет | Описание проекта и архитектуры (доступно без бэкенда) |
| `/:catchAll(.*)*` | `ErrorNotFound.vue` | Нет | Страница 404 |

### Компоненты и адаптивность
- **`MainLayout.vue`** — единый каркас (`q-header`, `q-drawer`, переключатель темы `Светлая/Тёмная/Авто`, глобальный баннер ошибок API).
- **`StudentsPage.vue`** — 3 адаптивных режима: `q-table` на десктопе (`md+`), сетка карточек на планшете (`sm`), компактный `q-list` на смартфоне (`xs`).
- **`StudentDialog.vue`** — 3-шаговый `q-stepper` с зависимыми правилами валидации (`expelledReason` при отчислении, `leaveEndDate > enrollmentDate` при академ. отпуске).

---

## Слайд 4. Pinia-хранилища и API-модуль

### Хранилища (`src/stores/`)
- **`useStudentsStore` (`students.js`):**
  - Состояние: `students`, `loading`, `saving`, `loaded`, `error`.
  - Вычисляемые геттеры (`computed`): `total`, `average`, `passedCount`, `failedCount`, `bestStudent`, `busy`.
  - Действия: `loadStudents`, `addStudent`, `updateStudent`, `removeStudent`, `removeStudents`, `increaseGrade` через общую обёртку `mutate()`.
- **`useAuthStore` (`auth.js`):**
  - Хранит `user` в `localStorage` через composable `useLocalStorage('auth-user', null)`.
  - Разделяет сетевые ошибки (`NETWORK_ERROR`) и неверные учётные данные (`INVALID_CREDENTIALS`).
- **`useUiStore` (`ui.js`):**
  - Управляет режимом темы (`light` / `dark` / `auto`) через `Quasar Dark` и сохраняет выбор в `localStorage`.

### API-модуль (`src/api/`)
- **`index.js`** — создаёт единый экземпляр `axios` с `baseURL: API_URL` (из `import.meta.env.API_URL`), `timeout: 5000` и централизованной функцией `errorMessage(error)`.
- **`students.js`** — `getStudents`, `createStudent`, `patchStudent`, `deleteStudent`.
- **`auth.js`** — `findUser(username, password)`.

---

## Слайд 5. Сборка, публикация и работа без бэкенда

### Production-сборка (`quasar.config.js`)
- `npm run build` (`quasar build`) собирает минифицированный SPA-бандл в `dist/spa/` с хешами в именах файлов (`assets/index-<hash>.js`) для **cache busting**.
- `publicPath: process.env.PUBLIC_PATH || './'` обеспечивает корректную загрузку JS/CSS в поддиректории GitHub Pages (`https://misis-git.github.io/WebProgramming/`).
- `defineEnv.API_URL` позволяет задать адрес бэкенда при сборке: `API_URL=https://... npm run build`.
- `vueRouterMode: 'hash'` предотвращает 404 на GitHub Pages при прямых переходах по глубоким ссылкам вида `/#/students/1`.

### Что будет, если сервер недоступен?
1. **Нет белого экрана и падений JS:** приложение полностью отрисовывается как статический SPA.
2. **На странице входа (`LoginPage.vue`):** попытка входа возвращает понятное сообщение с адресом недоступного API, не блокируя кнопку таймером перебора пароля; раздел `/#/about` и смена темы работают полностью автономно.
3. **В авторизованной сессии (`MainLayout`, `IndexPage`, `StudentsPage`, `StudentPage`):** отображается баннер ошибки и офлайн-карточка с кнопкой «Повторить загрузку», а мутирующие действия (добавить/редактировать/удалить) безопасно заблокированы (`!loaded || busy`), чтобы исключить рассинхрон данных.
4. **На защите:** полный CRUD демонстрируется с локальным `npm run api` (JSON Server), а ссылка на GitHub Pages подтверждает корректность сборки и отказоустойчивость интерфейса.
