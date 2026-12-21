# Деплой «ПДД Туниса» в Telegram 24/7 (бесплатно)

Приложение полностью статическое (React + Vite + TypeScript) и сохраняет прогресс в **Telegram CloudStorage** (плюс `localStorage`), поэтому платный сервер и база данных не нужны.

## Шаг 1. Создайте бота в Telegram (1 минута)
1. Откройте [@BotFather](https://t.me/BotFather) в Telegram.
2. Отправьте `/newbot` и придумайте имя (например, `ПДД Туниса`) и username (например, `my_tunisia_pdd_bot`).
3. Скопируйте полученный **токен** (вида `123456789:AAH...`).

## Шаг 2. Выложите сайт бесплатно (выберите один вариант)

### Вариант A: GitHub Pages (уже настроен workflow)
1. Создайте репозиторий (например, `tunisia-pdd`) и запушьте содержимое папки `tunisia-pdd` в ветку `main`.
2. В настройках репозитория: **Settings → Pages → Source → GitHub Actions**.
3. После сборки получите ссылку вида `https://<username>.github.io/tunisia-pdd/`.

### Вариант B: Vercel (просто через браузер или CLI)
1. В каталоге `tunisia-pdd` выполните `npx vercel --prod`.
2. Получите ссылку вида `https://tunisia-pdd.vercel.app`.

## Шаг 3. Привяжите Mini App к боту (навсегда, 24/7)
Запустите одну команду (подставьте свои значения):

```powershell
node bot/setup-miniapp.mjs "<ВАШ_ТОКЕН>" "https://<ВАШ_АДРЕС>/"
```

Готово! Откройте своего бота в Telegram — рядом с полем ввода появится постоянная кнопка **«ПДД Туниса 🇹🇳»**, которая работает круглосуточно даже при выключенном компьютере.

*(Опционально)* Если хотите, чтобы бот ещё и отвечал кнопкой на команду `/start`, загрузите файл `bot/cloudflare-worker.js` в бесплатный Cloudflare Worker, добавьте переменные `BOT_TOKEN` и `APP_URL`, и привяжите webhook через `https://api.telegram.org/bot<TOKEN>/setWebhook?url=<WORKER_URL>`.

## Локальный запуск для проверки
```powershell
npm install
npm run validate
npm run dev
```
