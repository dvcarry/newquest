# NewQuest - Случайные реплики

Приложение для отображения случайных реплик с использованием Node.js/Express на бэкенде и React на фронтенде.

## Структура проекта

```
newquest/
├── server/          # Backend (Node.js + Express + Sequelize + PostgreSQL)
└── client/          # Frontend (React + TypeScript + Vite)
```

## Запуск проекта

### 1. Запуск сервера (Backend)

```bash
cd server
npm install
npm run dev
```

Сервер запустится на `http://localhost:5231`

### 2. Запуск клиента (Frontend)

```bash
cd client
npm install
npm run dev
```

Клиент запустится на `http://localhost:5173`

## API Endpoints

- `GET /api/replicas/random` - получить случайную реплику

## Функциональность

- ✅ Модель Replica с полем `text` (без timestamps)
- ✅ Эндпоинт для получения случайной реплики
- ✅ React компонент для отображения реплик
- ✅ Красивый UI с градиентами и анимациями
- ✅ Обработка ошибок и состояния загрузки
- ✅ Адаптивный дизайн

## Технологии

**Backend:**
- Node.js + Express
- TypeScript
- Sequelize ORM
- PostgreSQL

**Frontend:**
- React 19
- TypeScript
- Vite
- CSS3 (градиенты, анимации)