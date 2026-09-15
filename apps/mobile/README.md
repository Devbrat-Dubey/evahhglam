# @evahhglam/mobile

Expo + React Native shell for the Evahhglam Android/iOS app.

This is intentionally a **scaffold only**. Screens are built after the web
storefront and the API are working — see [`docs/ROADMAP.md`](../../docs/ROADMAP.md).

## Run

```bash
pnpm install          # from the repo root
pnpm dev:mobile       # or: pnpm --filter @evahhglam/mobile dev
```

Then press `a` for an Android emulator/device, or scan the QR code with Expo Go.

## What it already shares with the web app

- `@evahhglam/types` — domain types mirroring the Prisma schema
- `@evahhglam/constants` — `OrderStatus`, `MetalType`, `PaymentProvider`
- `@evahhglam/validation` — the same Zod schemas the checkout form uses on web

## Next steps

1. Add `expo-router` and the tab navigator (Home / Shop / Cart / Account)
2. Port the product list + detail screens from the web components
3. Wire the shared API client at `EXPO_PUBLIC_API_URL`
