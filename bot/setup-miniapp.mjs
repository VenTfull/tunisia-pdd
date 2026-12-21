#!/usr/bin/env node
/**
 * Одноразовая настройка Telegram-бота для запуска Mini App «ПДД Туниса» 24/7.
 * После запуска кнопка «Открыть ПДД Туниса 🇹🇳» хранится прямо на серверах Telegram,
 * ноутбук держать включённым НЕ нужно.
 *
 * Использование:
 *   node bot/setup-miniapp.mjs <BOT_TOKEN> <HTTPS_APP_URL>
 *
 * Пример:
 *   node bot/setup-miniapp.mjs 123456:ABC... https://username.github.io/tunisia-pdd/
 */

const [, , token, rawUrl] = process.argv;

if (!token || !rawUrl) {
  console.error('Использование: node bot/setup-miniapp.mjs <BOT_TOKEN> <HTTPS_APP_URL>');
  process.exit(1);
}

if (!rawUrl.startsWith('https://')) {
  console.error('Ошибка: Telegram Mini App требует HTTPS-ссылку (например, GitHub Pages или Vercel).');
  process.exit(1);
}

const api = async (method, payload = {}) => {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!data.ok) {
    throw new Error(`${method} failed: ${data.description || JSON.stringify(data)}`);
  }
  return data.result;
};

try {
  const me = await api('getMe');
  console.log(`Подключён бот: @${me.username} (${me.first_name})`);

  await api('setChatMenuButton', {
    menu_button: {
      type: 'web_app',
      text: 'ПДД Туниса 🇹🇳',
      web_app: { url: rawUrl },
    },
  });
  console.log('✓ Установлена постоянная кнопка меню Mini App:', rawUrl);

  await api('setMyDescription', {
    description:
      'Подготовка к теоретическому экзамену по вождению в Тунисе (ATTT صنف ب): вопросы на арабском с переводом и разбором на русском, словарь, шпаргалки и симулятор 30 вопросов (24/30).',
  });
  console.log('✓ Обновлено описание бота');

  await api('setMyCommands', {
    commands: [
      { command: 'start', description: 'Открыть ПДД Туниса 🇹🇳' },
    ],
  });
  console.log('✓ Команда /start зарегистрирована');

  console.log(`\nГотово! Откройте https://t.me/${me.username} и нажмите кнопку «ПДД Туниса 🇹🇳» слева от поля ввода.`);
} catch (err) {
  console.error('Ошибка настройки:', err.message);
  process.exit(1);
}
