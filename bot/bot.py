import os
import requests
import asyncio
import logging
from aiogram import Bot, Dispatcher, types
from aiogram.filters import Command

logging.basicConfig(level=logging.INFO)

BOT_TOKEN = os.getenv("TG_BOT_TOKEN")
BACKEND = os.getenv("BACKEND_URL", "http://localhost:4000")

if not BOT_TOKEN:
    print("❌ ОШИБКА: Переменная TG_BOT_TOKEN не задана!")
    exit(1)

bot = Bot(token=BOT_TOKEN)
dp = Dispatcher()

@dp.message(Command("start"))
async def start_handler(message: types.Message):
    await message.answer(
        "Привет! Отправь свой номер телефона, чтобы привязать уведомления.\n"
        "Пример: +79001234567"
    )

@dp.message()
async def bind_phone_handler(message: types.Message):
    phone = message.text.strip()
    if not phone.startswith("+"):
        return await message.answer("Введите телефон в формате +7...")
    
    try:
        r = requests.post(
            f"{BACKEND}/api/auth/bind-telegram",
            json={"phone": phone, "chat_id": message.chat.id},
            timeout=10,
        )
        if r.ok:
            await message.answer("✅ Готово! Теперь вы будете получать уведомления об этапах.")
        else:
            await message.answer("❌ Пользователь не найден.")
    except Exception as e:
        await message.answer(f"Ошибка связи с сервером: {e}")

async def main():
    print("🚀 Бот запущен и ждет сообщений...")
    await dp.start_polling(bot)

if __name__ == "__main__":
    asyncio.run(main())
