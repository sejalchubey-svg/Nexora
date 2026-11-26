# Nexora — Online Bookstore (College Mini Project)

Nexora is a full-stack online bookstore project with two runnable parts:

1. **React frontend (primary demo)** — a polished single-page app that demonstrates every
   bookstore feature using **realistic mock data**. It runs entirely in the browser and does
   **not** require the backend or a database.
2. **Express + PostgreSQL backend (API)** — a layered REST API (auth, catalog, cart, orders)
   backed by a real PostgreSQL schema. Provided for completeness; not required for the UI demo.

> The UI demo and the backend are independent. You can demo the whole UI with mock data, then
> optionally run the backend to see the same flows against a real API/database.

---

## Quick start — React frontend (recommended for the demo)

### Option A: One-click launcher (Windows)

Double-click **`start-nexora.bat`** in the repository root. It will:

- check that Node.js is installed,
- install frontend dependencies if missing (and tell you the manual command),
- start the Vite dev server, and
- open <http://localhost:5173> in your browser once ready.

Keep the window open; press `Ctrl+C` to stop.

### Option B: Manual

```powershell
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**.

Production build (optional):

```powershell
cd frontend
npm run build      # outputs to frontend/dist
npm run preview    # preview the build locally
```

**Requirements:** Node.js **20+** and npm. No API keys, accounts, or external services needed.

---

## What works in the UI demo (mock/local state)

All of these respond in the browser using local React state (persisted to `localStorage`):

- Home page with hero and featured books.
- Catalog with **search** (title/author/ISBN), **category filters**, **sorting**
  (newest, price, title, rating) and **pagination**.
- Book details with quantity selector, add-to-cart, and related books.
- Cart: add, change quantity, remove, live subtotal/shipping/tax/total.
- Checkout: shipping form with **validation and error messages**.
- Order confirmation + order history + order detail.
- Mock **login / registration** with form validation (any valid email + 8-char password).
- Responsive layout, consistent styling, loading/empty/error states, toast notifications.

**Clearly simulated:** login, checkout, and order placement are **mock** actions. No real
payment is taken and no real order is sent to a server. The UI labels these as demo/simulated.

## What requires the backend (optional)

The backend implements the same domain against PostgreSQL: real JWT auth, password hashing,
catalog queries, cart persistence, and a transactional checkout that decrements inventory.
See “Run the full backend” below. The React demo does **not** call it.

---

## Tech stack (actual)

| Area | Technology | Purpose |
|------|-----------|---------|
| Frontend language | JavaScript (ES modules), JSX | UI code |
| Frontend framework | **React 18** | Component-based UI |
| Routing | **React Router 6** | Client-side routes |
| Build tool | **Vite 5** + `@vitejs/plugin-react` | Dev server + production build |
| Styling | Hand-written CSS | Design system |
| Backend runtime | **Node.js ≥20** | Server runtime |
| Backend framework | **Express 5** | REST API |
| Database | **PostgreSQL** via `pg` | Relational data + connection pool |
| Auth (backend) | `jsonwebtoken`, `bcryptjs` | JWT + password hashing |
| Validation | `zod` | Env/model/request validation |
| Security (backend) | `helmet`, `cors`, `express-rate-limit` | Headers, CORS, rate limiting |
| Logging (backend) | `pino`, `pino-http` | Structured logs |
| Dev/test (backend) | `vitest`, `supertest`, `eslint`, `prettier` | Test/lint tooling (declared) |
| DB tooling | Docker Compose | Optional local PostgreSQL |

**New dependencies added for the React frontend:** `react`, `react-dom`, `react-router-dom`,
`vite`, `@vitejs/plugin-react`. (The previous frontend was vanilla HTML/CSS/JS with no build
tool; React + Vite is the simplest standard setup.)

## External websites / APIs / API keys

**None.** The project does not call any external API and requires **no API keys or accounts**.
Book covers are generated with CSS gradients (no external images). The only network access is
`npm install` (to download dependencies) and, optionally, pulling the `postgres` Docker image.

---

## Project layout

```
frontend/                 # React app (Vite)
  index.html
  package.json
  vite.config.js
  src/
    main.jsx              # entry, mounts Router + Store
    App.jsx               # routes
    context/StoreContext.jsx   # cart/auth/orders mock state (localStorage)
    data/mockData.js      # books, categories, authors
    components/           # layout, books, common
    pages/                # Home, Catalog, BookDetail, Cart, Checkout, ...
    services/ (removed)   # (old vanilla api.js removed)
    styles/main.css
backend/                  # Express API (unchanged, optional)
  src/{config,models,repositories,services,controllers,routes,middleware}
  package.json
database/
  schema/schema.sql       # full PostgreSQL schema
  seeds/seed.js           # demo data
deployments/docker/docker-compose.yml
start-nexora.bat          # one-click Windows launcher
SYNOPSIS.md               # architecture & synopsis document
```

---

## Run the full backend (optional)

```powershell
# 1. Postgres (Docker) — creates DB and applies schema automatically
docker compose -f deployments/docker/docker-compose.yml up -d

# 2. Backend
cd backend
npm install
Copy-Item .env.example .env    # set JWT_SECRET and DATABASE_URL
npm run seed                   # load demo books/users
npm run dev                    # http://localhost:3000
```

Backend demo accounts (from seed): `demo@nexora.test` / `Password123!`.

> Note: the backend’s static-file serving points at the old frontend root; the supported way to
> run the UI is the Vite dev server (`npm run dev` in `frontend`). The backend is provided for
> the API/database portion of the project.

## Environment variables (backend only)

Copy `backend/.env.example` → `backend/.env`. All are **optional in development** except
`DATABASE_URL` (or the discrete `DB_*` values) and `JWT_SECRET` (required for login).

| Variable | Purpose | Required |
|----------|---------|----------|
| `NODE_ENV` | `development` \| `test` \| `production` | no (default development) |
| `HOST` | Bind host | no |
| `PORT` | HTTP port | no (default 3000) |
| `LOG_LEVEL` | pino log level | no |
| `CORS_ORIGIN` | Allowed browser origin(s), comma-separated | no |
| `JWT_SECRET` | Signing secret (≥32 chars) | **yes for auth / production** |
| `JWT_EXPIRES_IN` | Token lifetime | no |
| `BCRYPT_ROUNDS` | Password hashing cost | no |
| `DATABASE_URL` | Full Postgres connection string | **yes (or DB_\*)** |
| `DB_HOST`/`DB_PORT`/`DB_NAME`/`DB_USER`/`DB_PASSWORD`/`DB_SSL` | Discrete DB config | alternative to URL |

Never commit real secrets; `.env` is git-ignored.

## Limitations & notes

- UI uses mock data; checkout/payment are simulated.
- Backend was **not executed** during preparation (Node.js was not installed in the authoring
  environment). The React app likewise could not be built/run here; follow the commands above on
  a machine with Node 20+.
- Single-currency (USD), flat shipping (free over $50, else $4.99), zero tax (demo).
- See `SYNOPSIS.md` for the full architecture, data model, workflows, and future scope.