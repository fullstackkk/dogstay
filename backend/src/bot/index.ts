import TelegramBot from 'node-telegram-bot-api';

let bot: TelegramBot | null = null;

export const initBot = () => {
  const token = process.env.TELEGRAM_BOT_TOKEN;

  if (!token) {
    console.warn('⚠️ TELEGRAM_BOT_TOKEN not set');
    return;
  }

  bot = new TelegramBot(token, { polling: true });

  // Handle /start command
  bot.onText(/\/start/, async (msg) => {
    const chatId = msg.chat.id;
    const firstName = msg.from?.first_name || 'друг';

    const miniAppUrl = process.env.TELEGRAM_MINI_APP_URL || 'https://t.me/your_bot/app';

    await bot?.sendMessage(
      chatId,
      `Привет, ${firstName}! 🐕\n\nДобро пожаловать в DogStay — сервис для поиска передержки собак!\n\nЗдесь вы можете:\n• Найти ситтера для вашего питомца\n• Предложить услуги передержки\n• Оставлять и читать отзывы\n\nНажмите кнопку ниже, чтобы открыть приложение:`,
      {
        reply_markup: {
          inline_keyboard: [
            [
              {
                text: '🐾 Открыть DogStay',
                web_app: { url: miniAppUrl },
              },
            ],
          ],
        },
      }
    );
  });

  // Handle /help command
  bot.onText(/\/help/, async (msg) => {
    const chatId = msg.chat.id;

    await bot?.sendMessage(
      chatId,
      `📚 Справка по DogStay\n\n` +
        `🔹 Как найти ситтера:\n` +
        `1. Откройте приложение\n` +
        `2. Просмотрите объявления на карте\n` +
        `3. Отправьте заявку понравившемуся ситтеру\n\n` +
        `🔹 Как предложить услуги:\n` +
        `1. Создайте объявление "Предлагаю передержку"\n` +
        `2. Укажите условия и цену\n` +
        `3. Ждите заявок от владельцев собак\n\n` +
        `🔹 После принятия заявки вы сможете связаться напрямую через Telegram.\n\n` +
        `По вопросам: @support_username`
    );
  });

  bot.on('polling_error', (error) => {
    console.error('Bot polling error:', error);
  });

  console.log('🤖 Telegram Bot started');
};

// Send notification to user
export const sendNotification = async (tgId: number, message: string): Promise<boolean> => {
  if (!bot) {
    console.warn('Bot not initialized, cannot send notification');
    return false;
  }

  try {
    const miniAppUrl = process.env.TELEGRAM_MINI_APP_URL;

    await bot.sendMessage(tgId, message, {
      reply_markup: miniAppUrl
        ? {
            inline_keyboard: [
              [
                {
                  text: '📱 Открыть приложение',
                  web_app: { url: miniAppUrl },
                },
              ],
            ],
          }
        : undefined,
    });

    return true;
  } catch (error) {
    console.error('Failed to send notification:', error);
    return false;
  }
};

export const getBot = () => bot;

