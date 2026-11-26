# Synopsis & Technical Architecture — Nexora Online Bookstore

> This document is verified against the actual repository. It distinguishes **implemented backend
> behavior**, **frontend mock/demo behavior**, and **proposed future work**. Anything that could
> not be executed in the authoring environment is explicitly marked as an assumption.

---

## 1. Project Overview

**Title:** Nexora — An Online Bookstore Web Application

Nexora is a full-stack bookstore project. It has two independent, runnable parts:

- A **React single-page frontend** that demonstrates the complete shopping experience with
  realistic **mock data** (no backend required).
- An **Express + PostgreSQL REST backend** that implements the same domain (auth, catalog, cart,
  orders) against a real relational database.

The frontend is the primary demo artifact; the backend exists to show a real API and data model.

## 2. Problem Statement

Small bookstores and campus book-sale groups often manage inventory and orders manually
(paper/Excel), which is error-prone and does not scale. There is a need for a simple, low-cost
digital bookstore where customers can discover books, build a cart, and place orders, with data
stored reliably and a clean, demonstrable interface.

## 3. Objectives

- Provide a searchable, filterable, sortable book catalog with pagination.
- Support secure user registration/login (real JWT + hashed passwords in the backend; simulated
  in the frontend demo).
- Provide a persistent shopping cart and a guided checkout flow.
- Record orders and show order history/details.
- Deliver a polished, responsive UI suitable for a live demo, backed by a layered, maintainable
  codebase and a complete database schema.

## 4. Scope

**In scope (implemented):**
- Frontend (mock): home, catalog (search/filter/sort/paginate), book details, cart, checkout,
  order confirmation, order history/details, login, registration.
- Backend (real): auth, catalog, cart, orders + PostgreSQL schema + seed data.

**Out of scope / future:** real payment gateway, shipping/tax engines, reviews, wishlists,
coupons, notifications, inventory reservations, admin dashboard, image uploads. (The schema already
contains tables for most of these.)

## 5. Features

### Implemented in the React frontend (mock/local state)
- Home with hero + featured books.
- Catalog: text search (title/author/ISBN), category filter, sort (newest/price/title/rating),
  pagination.
- Book details: metadata, quantity selector, add-to-cart, related books.
- Cart: add / update quantity / remove, live totals (subtotal, shipping, tax, total).
- Checkout: shipping form with validation + inline error messages.
- Order confirmation, order history, order detail.
- Mock login/registration with validation; session persisted in `localStorage`.
- Responsive layout, empty/loading/error states, toast notifications.

### Implemented in the backend (real, PostgreSQL)
- Register/login/me/logout with JWT + bcrypt.
- Catalog list/search/filter/sort/paginate and detail (by id or slug).
- Cart get/add/update/remove per user.
- Checkout: cart → order in a single DB transaction, inventory decrement, order history/detail.

### Proposed (not implemented)
- Payments, shipping/tax calculation, reviews, wishlists, coupons, notifications, admin, uploads.

## 6. Technology Stack (each item’s actual use)

**Frontend**
- **JavaScript / JSX** — all UI code.
- **React 18** — component-based UI and local state.
- **React Router 6** — client-side routing (BrowserRouter).
- **Vite 5** + **@vitejs/plugin-react** — dev server and production build.
- **Hand-written CSS** — design system (responsive, accessible focus states).

**Backend**
- **Node.js ≥20** — runtime.
- **Express 5** — HTTP server and routing.
- **PostgreSQL** + **`pg`** — relational database and connection pool (parameterized SQL).
- **`jsonwebtoken`** — issue/verify access tokens.
- **`bcryptjs`** — password hashing/verification.
- **`zod`** — environment, model, and request validation.
- **`helmet`**, **`cors`**, **`express-rate-limit`** — security headers, CORS, rate limiting.
- **`pino`** / **`pino-http`** — structured logging.
- **`vitest`**, **`supertest`**, **`eslint`**, **`prettier`** — declared dev tooling (tests not yet written).

**Tooling**
- **npm** — package management.
- **Docker Compose** — optional local PostgreSQL with auto-loaded schema.
- **Windows batch launcher** (`start-nexora.bat`) — one-click start for the React demo.

**New dependencies added for React:** `react`, `react-dom`, `react-router-dom`, `vite`,
`@vitejs/plugin-react`. No other libraries were added; the backend stack is unchanged.

## 7. Architecture and Modules

### High-level diagram

```mermaid
flowchart LR
  subgraph Browser
    UI[React SPA\n(Vite dev server :5173)]
    Store[StoreContext\ncart / auth / orders\nlocalStorage]
    UI --- Store
  end

  subgraph Server[Optional: Express API :3000]
    Routes[Routes] --> Controllers[Controllers] --> Services[Services] --> Repos[Repositories] --> DB[(PostgreSQL)]
    MW[Auth + Error middleware] --- Routes
  end

  UI -. "mock data only (no network)" .-x Store
  UI -. "optional real API" .->|REST /api| Routes
```

The frontend demo is self-contained (mock data, no network). The backend is a separate layered
API used only if you choose to run it.

### Modules

**Frontend**
- `context/StoreContext.jsx` — global cart/auth/orders state with `localStorage` persistence.
- `data/mockData.js` — books, categories, authors.
- `components/` — `layout/Layout`, `books/{BookCard,BookGrid,BookCover,Rating}`, `common/{EmptyState,Spinner,Toaster}`.
- `pages/` — `Home`, `Catalog`, `BookDetail`, `Cart`, `Checkout`, `OrderConfirmation`,
  `OrderHistory`, `OrderDetail`, `Login`, `Register`, `NotFound`.

**Backend** (layered: routes → controllers → services → repositories → models)
- Auth: `models/user.model.js`, `repositories/user.repository.js`, `services/auth.service.js`,
  `controllers/auth.controller.js`, `routes/auth.routes.js`, `middleware/auth.middleware.js`.
- Catalog: `models/book.model.js`, `repositories/book.repository.js`, `services/book.service.js`,
  `controllers/books.controller.js`, `routes/books.routes.js`.
- Cart: `models/cart.model.js`, `repositories/cart.repository.js`, `services/cart.service.js`,
  `controllers/cart.controller.js`, `routes/cart.routes.js`.
- Orders: `models/order.model.js`, `repositories/order.repository.js`, `services/order.service.js`,
  `controllers/orders.controller.js`, `routes/orders.routes.js`.
- Platform: `config/environment.js`, `config/database.js`, `app.js`, `server.js`,
  `middleware/error.middleware.js`.

## 8. Main Workflows

### Catalog browsing
- **Frontend (mock):** `Catalog.jsx` filters/sorts the in-memory `books` array and paginates;
  `BookCard`/`BookDetail` render results. No network.
- **Backend (real):** `GET /api/books` → `books.service` parses query (zod) → `book.repository`
  runs parameterized SQL (search/category/sort/limit/offset) → mapped books.

### Authentication
- **Frontend (mock):** `Login.jsx`/`Register.jsx` validate inputs and set a mock user in
  `StoreContext` (persisted to `localStorage`). Clearly labeled demo.
- **Backend (real):** `POST /api/auth/register|login` → `auth.service` (bcrypt + JWT) →
  `user.repository`. Protected routes use `requireAuth` (Bearer token) and `requireRole`.

### Cart
- **Frontend (mock):** `StoreContext` add/update/remove with live totals; persisted locally.
- **Backend (real):** `/api/cart` endpoints resolve the user’s active cart and upsert items.

### Checkout / order
- **Frontend (mock):** `Checkout.jsx` validates the shipping form → `placeOrder()` creates a local
  order, clears the cart, and navigates to confirmation. **No payment, no server call.**
- **Backend (real):** `POST /api/orders/checkout` runs a transaction: locks the active cart, reads
  items/prices, computes totals, inserts `orders` + `order_items`, decrements `inventory`, marks
  the cart `converted`, commits.

## 9. Database Entities (from `database/schema/schema.sql`)

Core tables and relationships:

- **users** 1—* **carts**, **orders**, **reviews**, **wishlists**, **notifications**, **user_addresses**.
- **publishers** 1—* **books**; **authors** *—* **books** via **book_authors**.
- **categories** *—* **books** via **book_categories** (categories also self-reference via `parent_id`).
- **books** 1—1 **inventory**; 1—* **cart_items**, **order_items**.
- **carts** 1—* **cart_items** (one active cart per user, enforced by a partial unique index).
- **orders** 1—* **order_items**, **payments**, **shipments**, **order_coupons**.
- **coupons** *—* **orders** via **order_coupons**.
- **wishlists** 1—* **wishlist_items**; **reviews** belong to a book + user (unique per pair).

All tables use UUID PKs, `TIMESTAMPTZ` audit columns, and `updated_at` triggers; money is
`NUMERIC(12,2)`; many tables have check constraints and indexes.

## 10. API Endpoints (from the actual backend routes)

Base URL: `http://localhost:3000/api`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/health` | no | Health check |
| POST | `/auth/register` | no | Create account (returns user + JWT) |
| POST | `/auth/login` | no | Sign in (returns user + JWT) |
| GET | `/auth/me` | yes | Current user |
| POST | `/auth/logout` | yes | Logout (client discards token) |
| GET | `/books` | no | List/search/filter/sort/paginate |
| GET | `/books/categories` | no | List categories |
| GET | `/books/:idOrSlug` | no | Book detail |
| GET | `/cart` | yes | View cart |
| POST | `/cart/items` | yes | Add item |
| PATCH | `/cart/items/:itemId` | yes | Update quantity |
| DELETE | `/cart/items/:itemId` | yes | Remove item |
| POST | `/orders/checkout` | yes | Place order from cart |
| GET | `/orders` | yes | Order history |
| GET | `/orders/:id` | yes | Order detail |

The React demo does not call these; they are implemented for the backend portion.

## 11. External Websites, APIs, and Third-Party Services

**None are used.** The project:
- makes **no** external API calls,
- requires **no API keys, accounts, or secrets**,
- uses **CSS-generated book covers** (no external images),
- only accesses the network for `npm install` and (optionally) pulling the `postgres` Docker image.

## 12. Environment Variables (backend only)

Copy `backend/.env.example` → `backend/.env`. Placeholders only — never commit real secrets.

| Variable | Purpose | Required |
|----------|---------|----------|
| `NODE_ENV` | Runtime mode | no |
| `HOST` / `PORT` | Bind address/port | no |
| `LOG_LEVEL` | Log verbosity | no |
| `CORS_ORIGIN` | Allowed origin(s) | no |
| `JWT_SECRET` | Token signing secret (≥32 chars) | **yes for auth / production** |
| `JWT_EXPIRES_IN` | Token TTL | no |
| `BCRYPT_ROUNDS` | Hash cost | no |
| `DATABASE_URL` | Postgres connection string | **yes (or DB_\*)** |
| `DB_HOST`/`DB_PORT`/`DB_NAME`/`DB_USER`/`DB_PASSWORD`/`DB_SSL` | Discrete DB config | alternative |

The React frontend needs **no** environment variables.

## 13. Local Setup and Run

### React UI demo (primary)
```powershell
# One-click (Windows): double-click start-nexora.bat
# Or manually:
cd frontend
npm install
npm run dev        # http://localhost:5173
```

### Full backend + database (optional)
```powershell
docker compose -f deployments/docker/docker-compose.yml up -d   # Postgres + schema
cd backend
npm install
Copy-Item .env.example .env
npm run seed       # demo books/users
npm run dev        # http://localhost:3000
```

## 14. Limitations

- Frontend uses mock data; login/checkout/orders are simulated (no real payment/server order).
- Backend was **not executed** in the authoring environment (Node.js absent); the React build was
  likewise not run here — see README for exact commands.
- Single currency (USD), flat shipping (free ≥ $50 else $4.99), zero tax (demo).
- No automated tests yet (tooling configured).

## 15. Security Notes (relevant to this implementation)

- Backend: parameterized SQL (no string interpolation of user input), bcrypt password hashing,
  JWT with issuer/audience checks, `helmet` headers, CORS allow-list, and auth rate limiting.
- Secrets live in `.env` (git-ignored); placeholders only in docs.
- Frontend demo stores only non-sensitive mock state in `localStorage`; no secrets or real PII.

## 16. Future Scope

Integrate a payment provider; add shipping/tax; reviews, wishlists, coupons, notifications;
inventory reservations; an admin dashboard; image uploads; and automated tests (Vitest/Supertest).

## 17. Assumptions

- The older `PROJECT-STRUCTURE.md` describing a “blank scaffold” is outdated; the implemented
  code and this document take precedence.
- The app was not executed during preparation because Node.js was not installed in the authoring
  environment; run steps are provided for a machine with Node 20+ (and PostgreSQL for the backend).