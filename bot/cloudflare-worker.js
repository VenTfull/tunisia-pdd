/**
 * Опциональный бесплатный Cloudflare Worker (24/7) для ответа на /start кнопкой открытия Mini App.
 * Переменные окружения Worker:
 *   BOT_TOKEN — токен от @BotFather
 *   APP_URL   — HTTPS-ссылка на задеплоенное Mini App
 */

export default {
  async fetch(request, env) {
    if (request.method !== 'POST') {
      return new Response('Tunisia PDD Telegram Bot Webhook OK', { status: 200 });
    }

    const update = await request.json().catch(() => null);
    const chatId = update?.message?.chat?.id;
    const text = update?.message?.text || '';

    if (chatId && text.startsWith('/start')) {
      await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: '🇹🇳 Добро пожаловать в тренажёр ПДД Туниса (ATTT صنف ب)!\n\nВнутри:\n• 78 вопросов на арабском с переводом и разбором на русском\n• Симулятор экзамена ATTT: 30 вопросов, нужно 24/30\n• Словарь из 86 терминов + флеш-карточки\n• Шпаргалки по скоростям, баллам, алкоголю и знакам',
          reply_markup: {
            inline_keyboard: [
              [
                {
                  text: '🚗 Открыть ПДД Туниса',
                  web_app: { url: env.APP_URL },
                },
              ],
            ],
          },
        }),
      });
    }

    return new Response('ok', { status: 200 });
  },
};
