# ⚡ Быстрый деплой фронтенда (Vercel)

## 1. Git и GitHub (5 минут)

```bash
# Если Git еще не инициализирован
cd /Users/vladislavsobolev/projects/dog_care
git init
git add .
git commit -m "Initial commit"

# Создайте репозиторий на GitHub, затем:
git remote add origin https://github.com/YOUR_USERNAME/dogstay.git
git branch -M main
git push -u origin main
```

## 2. Деплой на Vercel (3 минуты)

1. Откройте [vercel.com](https://vercel.com) → **Sign Up** (через GitHub)
2. **Add New Project** → выберите репозиторий `dogstay`
3. Настройки:
   - **Root Directory**: `frontend` ⚠️
   - **Framework**: Vite (определится автоматически)
4. **Environment Variables**:
   ```
   VITE_API_URL=https://your-backend-url.com/api
   ```
5. **Deploy** → готово! 🎉

## 3. Обновить Telegram Bot

1. [@BotFather](https://t.me/BotFather) → `/myapps` → выберите бота
2. `/editapp` → обновите **Web App URL** на URL от Vercel

## Готово! ✅

Ваше приложение доступно по адресу: `https://dogstay-xxx.vercel.app`

---

📖 Подробная инструкция: см. `DEPLOY.md`

