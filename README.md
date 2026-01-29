# DogStay 🐕

Telegram Mini App для поиска передержки собак. Платформа позволяет владельцам собак найти ситтеров, а ситтерам — предложить свои услуги.

## 🚀 Функциональность

- **Карта объявлений** — интерактивная карта с маркерами всех активных объявлений
- **Два типа объявлений** — "Ищу передержку" и "Предлагаю передержку"
- **Система фильтров** — по типу, датам, цене, размеру собаки
- **Система заявок** — отправка, принятие и отклонение откликов
- **Уведомления** — через Telegram бота
- **Профили и отзывы** — рейтинговая система пользователей

## 📁 Структура проекта

```
dog_care/
├── frontend/           # Vue 3 + TypeScript + Vite
├── backend/            # Node.js + Express + TypeScript
├── shared/             # Общие типы
└── README.md
```

## 🛠 Технологии

### Frontend
- Vue 3 + Composition API
- TypeScript
- Vite
- Tailwind CSS
- Pinia (state management)
- Vue Router
- Leaflet (карты)
- @telegram-apps/sdk-vue

### Backend
- Node.js + Express
- TypeScript
- Supabase (PostgreSQL)
- node-telegram-bot-api

## ⚡ Быстрый старт

### Требования
- Node.js 18+
- npm или yarn
- Supabase аккаунт
- Telegram Bot Token

### 1. Клонирование и установка

```bash
cd dog_care

# Установка зависимостей frontend
cd frontend
npm install

# Установка зависимостей backend
cd ../backend
npm install
```

### 2. Настройка базы данных

1. Создайте проект в [Supabase](https://supabase.com)
2. Выполните SQL из `backend/src/database/schema.sql` в SQL Editor

### 3. Настройка переменных окружения

Backend (`backend/.env`):
```env
PORT=3000
NODE_ENV=development

SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

TELEGRAM_BOT_TOKEN=your_bot_token
TELEGRAM_MINI_APP_URL=https://your-app-url.com

FRONTEND_URL=http://localhost:5173
```

Frontend (`frontend/.env`):
```env
VITE_API_URL=http://localhost:3000/api
```

### 4. Создание Telegram бота

1. Создайте бота через [@BotFather](https://t.me/BotFather)
2. Получите токен бота
3. Настройте Mini App через BotFather:
   - `/newapp` — создать Mini App
   - Укажите URL вашего frontend

### 5. Запуск

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

Frontend будет доступен на `http://localhost:5173`
Backend API — на `http://localhost:3000`

## 📱 Тестирование Mini App

Для тестирования Mini App:

1. Используйте [ngrok](https://ngrok.com) для публичного URL:
```bash
ngrok http 5173
```

2. Настройте URL в BotFather
3. Откройте бота в Telegram и запустите Mini App

## 🚀 Деплой

### Frontend (Vercel)

```bash
cd frontend
npm run build
# Деплой через Vercel CLI или GitHub интеграцию
```

### Backend (Railway/Render)

1. Создайте проект на Railway или Render
2. Подключите репозиторий
3. Настройте переменные окружения
4. Укажите команду запуска: `npm start`

## 📝 API Endpoints

### Auth
- `POST /api/auth/telegram` — авторизация через Telegram
- `GET /api/auth/me` — текущий пользователь

### Ads
- `GET /api/ads` — список объявлений (с фильтрами)
- `GET /api/ads/:id` — детали объявления
- `POST /api/ads` — создание объявления
- `PUT /api/ads/:id` — обновление
- `DELETE /api/ads/:id` — удаление

### Applications
- `GET /api/applications/incoming` — входящие заявки
- `GET /api/applications/outgoing` — исходящие заявки
- `POST /api/applications` — отправить заявку
- `PUT /api/applications/:id/accept` — принять
- `PUT /api/applications/:id/reject` — отклонить

### Users
- `GET /api/users/:id` — профиль пользователя
- `PUT /api/users/me` — обновить свой профиль
- `GET /api/users/:id/ads` — объявления пользователя
- `GET /api/users/:id/reviews` — отзывы о пользователе

### Reviews
- `POST /api/reviews` — оставить отзыв

## 📄 Лицензия

MIT

