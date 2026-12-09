# NFT Gift — TON Connect

A Telegram bot and GitHub Pages Mini App for transparent TON wallet connection.

## Current functionality
- Telegram bot presents **ДА / НЕТ**.
- **НЕТ** ends the flow without action.
- **ДА** opens the GitHub Pages Mini App.
- The Mini App connects a TON wallet and displays its public address.
- The user can copy the address or disconnect the wallet.
- No seed phrase or private key is requested or stored.
- Wallet connection does not authorize an NFT transfer.

## Mini App
Published page:
https://wortyvibekoding.github.io/nft-gift-connect/

TON Connect manifest:
https://wortyvibekoding.github.io/nft-gift-connect/tonconnect-manifest.json

GitHub Pages is configured from the `main` branch root.

## Run the Telegram bot on Windows
1. Install Python 3.11 or newer.
2. Copy `.env.example` to `.env`.
3. Create a Telegram bot with @BotFather and put its new token in `BOT_TOKEN`.
4. Install dependencies:
   ```powershell
   py -m pip install -r requirements.txt
   ```
5. Start:
   ```powershell
   py bot.py
   ```
6. Open the bot and send `/start`.

## Deploy the bot
Run it on an always-on Python host. Set `BOT_TOKEN` and `MINI_APP_URL` as environment variables in the host's secret settings. Do not upload `.env` or bot tokens to GitHub.

## Asset transfers
This repository currently provides wallet connection only. A wallet connection is not consent to transfer an NFT. Any legitimate sale or gift should identify the exact NFT and recipient, disclose the transaction clearly, and require the owner to approve it in their wallet. Never ask users for recovery phrases or private keys.
