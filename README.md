# NFT Gift — TON Connect

A small GitHub Pages frontend that connects a TON wallet and displays its public address.

## Deploy
1. Open **Settings → Pages**.
2. Select **Deploy from a branch**.
3. Choose branch `main` and folder `/(root)`.
4. Wait for the Pages deployment workflow to finish.

## What this frontend does
- Connects a TON wallet using TON Connect.
- Displays the connected public address.
- Lets the user copy the address or disconnect.

## What it does not do
- It never asks for a seed phrase or private key.
- It does not automatically transfer NFTs.
- Wallet connection is not consent to transfer an asset.
- Any future transfer feature must identify the exact NFT and recipient and require a separate confirmation in the owner's wallet.

Manifest: `/tonconnect-manifest.json`.
