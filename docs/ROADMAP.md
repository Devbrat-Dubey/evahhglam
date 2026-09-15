# Roadmap

## Phase 1 — Foundations (current)

- [x] Monorepo scaffold (pnpm + Turborepo)
- [x] Prisma schema with pricing modes and order price snapshots
- [x] API modules (controller → service → repository) with core endpoints
- [x] Web: home, category listing, product detail, cart, checkout (payment stubbed)
- [x] Shared types / constants / validation packages
- [ ] Mobile: Expo shell only

## Phase 2 — Real data & auth

- [ ] Run migrations against local Postgres, seed catalogue
- [ ] Auth: register / login / refresh (JWT), protected cart + orders
- [ ] Wire web pages to the API instead of placeholder data
- [ ] Metal rate ingestion job (daily) writing `MetalRateSnapshot`

## Phase 3 — Payments & fulfilment

- [ ] Stripe + Razorpay providers behind the `PaymentProvider` interface
- [ ] Webhook handling → order status transitions
- [ ] Order history + tracking pages

## Phase 4 — Mobile

- [ ] expo-router tabs: Home / Shop / Cart / Account
- [ ] Reuse `@evahhglam/validation` for checkout forms
- [ ] Push notifications for order updates

## Phase 5 — Admin & content

- [ ] Admin dashboard (product CRUD, Cloudinary uploads, rate overrides)
- [ ] Reviews moderation
- [ ] Wishlist sync across devices
