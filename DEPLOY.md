# 🚀 Инструкция по деплою фронтенда DogStay

## Подготовка к деплою

### 1. Инициализация Git (если еще не сделано)

```bash
cd /Users/vladislavsobolev/projects/dog_care

# Проверьте статус Git
git status

# Если репозиторий не инициализирован, выполните:
git init
git add .
git commit -m "Initial commit: DogStay Telegram Mini App"
```

### 2. Создание репозитория на GitHub

1. Перейдите на [GitHub](https://github.com) и создайте новый репозиторий:
   - Название: `dogstay` (или любое другое)
   - **НЕ** добавляйте README, .gitignore или лицензию (они уже есть)
   - Сделайте репозиторий **публичным** (для бесплатного деплоя)

2. Подключите локальный репозиторий к GitHub:

```bash
# Замените YOUR_USERNAME на ваш GitHub username
git remote add origin https://github.com/YOUR_USERNAME/dogstay.git
git branch -M main
git push -u origin main
```

## 🎯 Вариант 1: Деплой на Vercel (Рекомендуется)

Vercel — лучший выбор для Vue/Vite приложений. Бесплатный план включает:
- Автоматический деплой при push в GitHub
- HTTPS из коробки
- Глобальный CDN
- Переменные окружения

### Шаги:

#### 1. Подготовка проекта

Убедитесь, что файл `frontend/vercel.json` существует (уже создан).

#### 2. Регистрация на Vercel

1. Перейдите на [vercel.com](https://vercel.com)
2. Нажмите **"Sign Up"**
3. Войдите через **GitHub** (рекомендуется)

#### 3. Импорт проекта

1. В дашборде Vercel нажмите **"Add New..."** → **"Project"**
2. Выберите ваш репозиторий `dogstay`
3. Настройте проект:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `frontend` ⚠️ **ВАЖНО!**
   - **Build Command**: `npm run build` (должен определиться автоматически)
   - **Output Directory**: `dist` (должен определиться автоматически)
   - **Install Command**: `npm install`

#### 4. Настройка переменных окружения

В разделе **"Environment Variables"** добавьте:

```
VITE_API_URL=https://your-backend-url.com/api
```

⚠️ **Важно**: Замените `your-backend-url.com` на URL вашего бэкенда (если он уже задеплоен).

Если бэкенд еще не задеплоен, можно временно оставить:
```
VITE_API_URL=http://localhost:3000/api
```
И обновить позже.

#### 5. Деплой

1. Нажмите **"Deploy"**
2. Дождитесь завершения сборки (обычно 1-2 минуты)
3. Vercel автоматически создаст URL вида: `https://dogstay-xxx.vercel.app`

#### 6. Настройка кастомного домена (опционально)

1. В настройках проекта → **"Domains"**
2. Добавьте свой домен (если есть)

### Автоматический деплой

После первого деплоя, каждый push в ветку `main` будет автоматически триггерить новый деплой.

---

## 🎯 Вариант 2: Деплой на Netlify

Netlify — альтернатива Vercel с похожим функционалом.

### Шаги:

#### 1. Создание файла конфигурации

Создайте файл `frontend/netlify.toml`:

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

#### 2. Регистрация на Netlify

1. Перейдите на [netlify.com](https://netlify.com)
2. Нажмите **"Sign up"**
3. Войдите через **GitHub**

#### 3. Импорт проекта

1. Нажмите **"Add new site"** → **"Import an existing project"**
2. Выберите **GitHub** и авторизуйтесь
3. Выберите репозиторий `dogstay`
4. Настройте:
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`

#### 4. Переменные окружения

В разделе **"Site settings"** → **"Environment variables"**:

```
VITE_API_URL=https://your-backend-url.com/api
```

#### 5. Деплой

1. Нажмите **"Deploy site"**
2. Netlify создаст URL: `https://random-name-123.netlify.app`

---

## 🎯 Вариант 3: Деплой на GitHub Pages

GitHub Pages — бесплатный хостинг для статических сайтов прямо из GitHub.

### Шаги:

#### 1. Установка плагина для Vite

```bash
cd frontend
npm install --save-dev vite-plugin-gh-pages
```

#### 2. Обновление `vite.config.ts`

Добавьте в `frontend/vite.config.ts`:

```typescript
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { resolve } from 'path';
import ghPages from 'vite-plugin-gh-pages';

export default defineConfig({
  plugins: [
    vue(),
    ghPages({
      branch: 'gh-pages',
      dir: 'dist',
    }),
  ],
  base: '/dogstay/', // Замените на название вашего репозитория
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  // ... остальная конфигурация
});
```

#### 3. Создание GitHub Actions workflow

Создайте файл `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
      
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        
    - name: Install dependencies
      run: |
        cd frontend
        npm ci
        
    - name: Build
      run: |
        cd frontend
        npm run build
      env:
        VITE_API_URL: ${{ secrets.VITE_API_URL }}
        
    - name: Deploy
      uses: peaceiris/actions-gh-pages@v3
      with:
        github_token: ${{ secrets.GITHUB_TOKEN }}
        publish_dir: ./frontend/dist
```

#### 4. Настройка Secrets

В репозитории GitHub:
1. **Settings** → **Secrets and variables** → **Actions**
2. Добавьте **New repository secret**:
   - Name: `VITE_API_URL`
   - Value: `https://your-backend-url.com/api`

#### 5. Включение GitHub Pages

1. **Settings** → **Pages**
2. **Source**: выберите `gh-pages` branch
3. **Folder**: `/ (root)`

---

## 📝 После деплоя

### 1. Обновите URL в Telegram Bot

1. Откройте [@BotFather](https://t.me/BotFather) в Telegram
2. Отправьте `/myapps`
3. Выберите ваш бот
4. Отправьте `/editapp`
5. Обновите **Web App URL** на ваш новый URL (например, `https://dogstay-xxx.vercel.app`)

### 2. Обновите переменные окружения бэкенда

В настройках вашего бэкенда (Railway/Render) обновите:

```
FRONTEND_URL=https://your-frontend-url.vercel.app
TELEGRAM_MINI_APP_URL=https://your-frontend-url.vercel.app
```

### 3. Проверка работы

1. Откройте вашего бота в Telegram
2. Нажмите на кнопку Mini App
3. Проверьте, что приложение загружается и работает

---

## 🔧 Решение проблем

### Проблема: "404 Not Found" при переходе по роутам

**Решение**: Убедитесь, что настроены redirects/rewrites для SPA:
- Vercel: файл `vercel.json` уже содержит правильные настройки
- Netlify: файл `netlify.toml` должен содержать redirect rule
- GitHub Pages: может потребоваться дополнительная настройка

### Проблема: API запросы не работают

**Решение**: 
1. Проверьте переменную окружения `VITE_API_URL`
2. Убедитесь, что CORS настроен на бэкенде
3. Проверьте, что бэкенд доступен по указанному URL

### Проблема: Стили не применяются

**Решение**: 
1. Убедитесь, что `tailwind.config.js` правильно настроен
2. Проверьте, что все CSS файлы импортированы в `main.ts`

---

## 📊 Сравнение вариантов

| Параметр | Vercel | Netlify | GitHub Pages |
|----------|--------|---------|--------------|
| Простота | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ |
| Скорость | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ |
| Автодеплой | ✅ | ✅ | ✅ (через Actions) |
| Переменные окружения | ✅ | ✅ | ✅ (через Secrets) |
| Кастомный домен | ✅ | ✅ | ✅ |
| HTTPS | ✅ | ✅ | ✅ |

**Рекомендация**: Используйте **Vercel** — самый простой и быстрый вариант для Vue/Vite приложений.

---

## ✅ Чеклист перед деплоем

- [ ] Код закоммичен и запушен в GitHub
- [ ] Все зависимости установлены (`npm install`)
- [ ] Проект собирается без ошибок (`npm run build`)
- [ ] Переменные окружения подготовлены
- [ ] URL бэкенда известен (или будет обновлен позже)
- [ ] Telegram бот создан и готов к настройке

---

Удачи с деплоем! 🚀

