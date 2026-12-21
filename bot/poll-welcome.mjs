#!/usr/bin/env node
/**
 * Временный long-polling ответчик на /start (без сохранения токена в коде).
 * Использование:
 *   $env:BOT_TOKEN="<TOKEN>"; $env:APP_URL="https://..."; node bot/poll-welcome.mjs
 */

const token = process.env.BOT_TOKEN;
const appUrl = process.env.APP_URL;

if (!token || !appUrl) {
  console.error('Нужны переменные окружения BOT_TOKEN и APP_URL.');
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
    throw new Error(`${method}: ${data.description || JSON.stringify(data)}`);
  }
  return data.result;
};

let offset = 0;
console.log('poll-welcome запущен для:', appUrl);

while (true) {
  try {
    const updates = await api('getUpdates', {
      offset,
      timeout: 30,
      allowed_updates: ['message'],
    });
    for (const upd of updates) {
      offset = upd.update_id + 1;
      const msg = upd.message;
      const chatId = msg?.chat?.id;
      const text = msg?.text || '';
      if (chatId && text.startsWith('/start')) {
        await api('sendMessage', {
          chat_id: chatId,
          text:
            '🇹🇳 Добро пожаловать в тренажёр ПДД Туниса (ATTT صنف ب)!\n\n' +
            '• 78 вопросов на арабском с переводом и разбором на русском\n' +
            '• Симулятор экзамена ATTT: 30 вопросов, нужно 24/30\n' +
            '• Словарь из 86 терминов + флеш-карточки\n' +
            '• Шпаргалки по скоростям, баллам, алкоголю и знакам',
          reply_markup: {
            inline_keyboard: [
              [
                {
                  text: '🚗 Открыть ПДД Туниса',
                  web_app: { url: appUrl },
                },
              ],
            ],
          },
        });
        console.log(`Отправлено приветствие в чат ${chatId}`);
      }
    }
  } catch (err) {
    console.error('Ошибка polling:', err.message);
    await new Promise((r) => setTimeout(r, 3000));
  }
}
