# Evahhglam — Architecture

Multi-category jewelry storefront (gold, diamond/gemstone, silver/fashion) delivered as a
website and an Android app that share **one backend and one database**.

```
┌──────────────┐     ┌──────────────┐
│  apps/web    │     │ apps/mobile  │
│  Next.js 14  │     │ Expo / RN    │
└──────┬───────┘     └──────┬───────┘
       │  HTTPS / JSON      │
       └─────────┬──────────┘
                 ▼
         ┌──────────────┐        ┌────────────────┐
         │  apps/api    │──────▶ │  PostgreSQL    │
         │  Express +   │ Prisma │  (docker)      │
         │  TypeScript  │        └────────────────┘
         └──────┬───────┘
                │ pluggable adapters
      ┌─────────┼──────────────┐
      ▼         ▼              ▼
   Stripe    Razorpay      Cloudinary
   (stub)    (stub)        (stub)
```

## Monorepo layout

| Path                  | Package                 | Purpose                                                |
| --------------------- | ----------------------- | ------------------------------------------------------ |
| `apps/web`            | `@evahhglam/web`        | Storefront — Next.js App Router, Tailwind              |
| `apps/mobile`         | `@evahhglam/mobile`     | Android/iOS app — Expo (scaffold only for now)         |
| `apps/api`            | `@evahhglam/api`        | REST API — Express, Prisma, 3-layer modules            |
| `packages/types`      | `@evahhglam/types`      | Domain interfaces mirroring the Prisma schema          |
| `packages/constants`  | `@evahhglam/constants`  | Enums: `OrderStatus`, `MetalType`, `PaymentProvider` … |
| `packages/validation` | `@evahhglam/validation` | Zod schemas shared by web + mobile + api               |

Shared packages ship **TypeScript source** (no build step). Next.js compiles them via
`transpilePackages`, Metro via Babel, and the API bundles them with `tsup`.

## Backend — strict 3-layer modules

Every module under `apps/api/src/modules/<name>/` follows:

```
<name>.routes.ts       ← Express router: path → controller
<name>.controller.ts   ← HTTP concerns only: parse/validate, call service, shape response
<name>.service.ts      ← Business rules: pricing, stock, auth checks, orchestration
<name>.repository.ts   ← Data access only: Prisma queries, no business logic
```

Rules:

- Controllers never touch Prisma. Repositories never throw HTTP errors.
- Services are the only layer allowed to call other modules' services.
- Validation uses the shared Zod schemas from `@evahhglam/validation` wherever one exists.

## Pricing model

`Product.pricingMode` is either `FIXED` or `WEIGHT_BASED`.

- **FIXED** — `Product.basePrice` (or the variant's `priceOverride`) is the sell price.
- **WEIGHT_BASED** — `price = weightGrams × latestMetalRate(metalType, purity) × (1 + makingChargePercent/100)`
  where the rate comes from the most recent `MetalRateSnapshot` for that metal + purity.

## Order price snapshots (business-critical)

`OrderItem.priceAtPurchase` is written **once** at order creation and is never recomputed.
Gold/silver rates move daily; historical orders must always show what the customer actually
paid. Each order item also stores the `metalRateSnapshotId` that was used, for auditability.

## Payments

`apps/api/src/modules/payments/providers/` exposes a `PaymentProvider` interface with
`createIntent`, `confirm`, and `verifyWebhook`. `stripe.provider.ts` and `razorpay.provider.ts`
are stubs; `mock.provider.ts` is the default in development. Selected via `PAYMENT_PROVIDER`.

## Images

Product images store a Cloudinary `publicId` + `url`. Uploads are stubbed; placeholders
use `placehold.co` URLs until real Cloudinary keys are wired in.
