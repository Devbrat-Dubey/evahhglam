# Evahhglam

Multi-category jewelry e-commerce platform — gold, diamond & gemstone, silver & fashion —
delivered as a website and an Android app that share one backend and one database.

## Stack

| Layer    | Tech                                              |
| -------- | ------------------------------------------------- |
| Website  | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| Mobile   | React Native + Expo, TypeScript                   |
| Backend  | Node.js + Express, TypeScript                     |
| Database | PostgreSQL + Prisma                               |
| Images   | Cloudinary (stubbed)                              |
| Payments | Stripe + Razorpay behind one interface (stubbed)  |
| Tooling  | pnpm workspaces + Turborepo                       |

## Repository layout

```
evahhglam/
├── apps/
│   ├── web/          Next.js storefront
│   ├── mobile/       Expo React Native app (scaffold)
│   └── api/          Express API + Prisma schema
├── packages/
│   ├── types/        Shared TS interfaces (Product, Order, User, …)
│   ├── constants/    Shared enums (OrderStatus, MetalType, PaymentProvider)
│   └── validation/   Shared Zod schemas (cart, checkout, product forms)
├── docs/             Architecture, API reference, roadmap
├── .env.example
├── docker-compose.yml
└── package.json
```

## Getting started

Requires **Node ≥ 18.18** and **pnpm 9** (`npm i -g pnpm@9`).

```bash
cp .env.example .env
pnpm install

# database
pnpm db:up            # starts Postgres in Docker
pnpm db:generate      # prisma generate
pnpm db:migrate       # prisma migrate dev
pnpm db:seed          # seed categories, products, metal rates

# apps
pnpm dev:api          # http://localhost:4000/api
pnpm dev:web          # http://localhost:3000
pnpm dev:mobile       # Expo dev server
```

`pnpm dev` runs everything through Turborepo.

## Committing

Every commit message must follow the sequenced format:

```
[EGM-XXXX]: description
```

for example `[EGM-0001]: initial changes for the evahhglam website`. The number
comes from `.commit-seq` at the repo root and increments by one per commit.

**Don't run `git commit -m` directly.** Use the helper, which stages everything,
picks the next number, commits, and updates `.commit-seq` for you:

```bash
./commit.sh "add cart page"        # macOS / Linux / Git Bash
.\commit.ps1 "add cart page"       # Windows PowerShell
```

A [husky](https://typicode.github.io/husky/) `commit-msg` hook at the monorepo
root validates the subject line of every commit (including ones touching only
`apps/web`, `apps/mobile`, `apps/api` or `packages/*`) and rejects anything that
doesn't match `[EGM-XXXX]: …`. Hooks are installed automatically by
`pnpm install` via the `prepare` script.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the design and
[docs/API.md](docs/API.md) for endpoints.
