import asyncio
import os

from aiogram import Bot, Dispatcher, F
from aiogram.filters import CommandStart
from aiogram.types import (
    Message, CallbackQuery, InlineKeyboardMarkup,
    InlineKeyboardButton, WebAppInfo
)
from dotenv import load_dotenv

load_dotenv()

BOT_TOKEN = os.getenv("BOT_TOKEN", "").strip()
MINI_APP_URL = os.getenv(
    "MINI_APP_URL",
    "https://wortyvibekoding.github.io/nft-gift-connect/"
).strip()

if not BOT_TOKEN:
    raise RuntimeError("BOT_TOKEN is missing. Add it to the .env file.")
if not MINI_APP_URL.startswith("https://"):
    raise RuntimeError("MINI_APP_URL must be a public HTTPS URL.")

bot = Bot(BOT_TOKEN)
dp = Dispatcher()


@dp.message(CommandStart())
async def start(message: Message):
    keyboard = InlineKeyboardMarkup(inline_keyboard=[[
        InlineKeyboardButton(text="ДА", callback_data="offer:yes"),
        InlineKeyboardButton(text="НЕТ", callback_data="offer:no"),
    ]])
    await message.answer(
        "🎁 NFT Transfer\n\n"
        "Это предложение открыть приложение для просмотра подключения TON-кошелька. "
        "Подключение само по себе не передаёт NFT. Никаких seed-фраз или приватных "
        "ключей вводить не нужно.\n\n"
        "Продолжить?",
        reply_markup=keyboard,
    )


@dp.callback_query(F.data == "offer:no")
async def decline(callback: CallbackQuery):
    await callback.answer("Отказ принят.")
    if callback.message:
        await callback.message.edit_text(
            "Вы отказались. Никаких действий не выполнено."
        )


@dp.callback_query(F.data == "offer:yes")
async def accept(callback: CallbackQuery):
    await callback.answer()
    keyboard = InlineKeyboardMarkup(inline_keyboard=[[
        InlineKeyboardButton(
            text="Открыть приложение",
            web_app=WebAppInfo(url=MINI_APP_URL),
        )
    ]])
    if callback.message:
        await callback.message.answer(
            "Откройте приложение. Оно покажет публичный адрес подключённого "
            "кошелька. Подключение не означает согласие на перевод NFT.",
            reply_markup=keyboard,
        )


async def main():
    await dp.start_polling(bot)


if __name__ == "__main__":
    asyncio.run(main())
