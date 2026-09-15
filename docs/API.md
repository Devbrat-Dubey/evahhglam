# API Reference (v1)

Base URL: `http://localhost:4000/api`

All responses are JSON. Errors use
`{ "error": { "code": string, "message": string, "details"?: unknown } }`.

| Method | Path                            | Auth | Description                                                                                   |
| ------ | ------------------------------- | ---- | --------------------------------------------------------------------------------------------- |
| GET    | `/health`                       | –    | Liveness check                                                                                |
| GET    | `/products`                     | –    | List products. Query: `category`, `metal`, `minPrice`, `maxPrice`, `search`, `sort`, `page`, `limit` |
| GET    | `/products/:id`                 | –    | Product detail (by id **or** slug) with variants, images, reviews summary                     |
| GET    | `/categories`                   | –    | Category tree (root categories with nested children)                                          |
| GET    | `/categories/:slug`             | –    | Single category with children                                                                 |
| GET    | `/cart`                         | opt  | Current cart (identified by `x-cart-id` header or auth)                                       |
| POST   | `/cart/items`                   | opt  | Add item `{ productId, variantId?, quantity }`                                                |
| PATCH  | `/cart/items/:itemId`           | opt  | Update quantity                                                                               |
| DELETE | `/cart/items/:itemId`           | opt  | Remove item                                                                                   |
| POST   | `/orders`                       | opt  | Create order from cart + shipping address                                                     |
| GET    | `/orders/:id`                   | opt  | Order detail                                                                                  |
| POST   | `/payments/create-intent`       | opt  | `{ orderId, provider? }` → provider-specific client payload                                   |
| GET    | `/metal-rates/latest`           | –    | Latest rate per metal/purity                                                                  |
| POST   | `/auth/register`, `/auth/login` | –    | Stubbed for now                                                                               |
| GET    | `/users/me`                     | yes  | Stubbed for now                                                                               |
| GET    | `/wishlist`                     | yes  | Stubbed for now                                                                               |
| GET    | `/products/:id/reviews`         | –    | Stubbed for now                                                                               |

"opt" = works anonymously via `x-cart-id` header today; will require auth once the auth
module is wired.
