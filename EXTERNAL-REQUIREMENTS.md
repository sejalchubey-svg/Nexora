# Nexora — External Services & Resources Plan

**Scope of this document:** analysis and planning only. No service is integrated, no key is
embedded, and no application behavior is changed by writing this file.

**Source of truth:** the actual repository (code, `package.json`, `.env.example`,
`database/schema/schema.sql`, `README.md`, `SYNOPSIS.md`). Where the docs and code disagree, the
code wins and the conflict is listed in §12.

**Legend used throughout**
- **[A] Implemented now** — already in the repo and working (or mock-working) today.
- **[B] Needed only for a convincing prototype** — optional polish for the demo; mock/local is fine.
- **[C] Needed only for a real production bookstore** — do **not** enable for this prototype.

> The project currently uses **no external APIs, no API keys, and no paid services.** The React
> demo runs on mock data in `localStorage`; the Express backend uses only a local PostgreSQL
> database. Everything below is therefore **[B]** or **[C]** unless marked **[A]**.

---

## 0. Current implementation baseline (verified)

| Area | State in repo | Class |
|------|---------------|-------|
| Book catalog data | 12 hard-coded books in `frontend/src/data/mockData.js` | [A] mock |
| Search / filter / sort / paginate | Client-side in `pages/Catalog.jsx` | [A] mock |
| Book covers | CSS gradient placeholders (`BookCover.jsx`); `coverImageUrl` is `null` | [A] local |
| Prices | Mock `price` / `salePrice` / `effectivePrice` fields | [A] mock |
| Auth | Mock login/register in `StoreContext.jsx` (localStorage) | [A] mock |
| Backend auth | Real JWT + bcrypt (`backend/src/services/auth.service.js`) | [A] real (local) |
| Cart / checkout / orders | Mock, local state; checkout labeled simulated | [A] mock |
| Database | PostgreSQL schema `database/schema/schema.sql` (local/Docker) | [A] real (local) |
| Email / notifications | None (no email sent) | — |
| Payments / tax / shipping | None (no real payment/shipping) | — |
| Monitoring / analytics | None | — |
| External API keys | None in `.env.example` or code | — |

**No external service is currently integrated.** Any integration below is future work.

---

## 1. Book catalog and search

**What it needs to do:** show title, authors, ISBN, publisher, edition, description, language,
categories, page count, cover image, and a preview link; search by title/author/ISBN; handle
missing fields gracefully.

**Provider options**
- **Open Library** (free, no key) — metadata + covers; good for discovery. Not a high-traffic
  backend; asks you to cache and identify your app.
- **Google Books API** (free with an API key; per-project quota) — rich metadata, preview links,
  page counts, categories.
- **ISBNdb** (paid) — very large DB, up to 19 data points incl. edition, binding, pages, list
  price, cover, language, synopsis.
- **Publisher / retailer feeds** (paid/partner) — most accurate commercial data.

**Recommended for this prototype:** **Open Library** (covers + basic metadata) and/or **Google
Books API** (metadata + preview). Both are free to start and need no paid plan. Keep the existing
mock data as the offline fallback.

**Account / key / cost**
- Open Library: **no account, no key**; optional app registration; free.
- Google Books: **Google Cloud project + API key**; free tier with a per-project daily quota (not
  published as a fixed number — confirm in Cloud Console). No paid plan required for a demo.
- ISBNdb: **paid subscription + API key** (Basic 7-day trial); **not recommended** for a college
  prototype.

**Where the credential lives:** Google Books API key is a **public-data key** and may be used from
the browser, but the safer pattern is to proxy through the backend and keep the key server-side.
ISBNdb keys **must stay on the backend** (its docs forbid query-string keys).

**Free/mock enough?** **Yes.** Current mock data + CSS covers is enough for the demo.

**Limitations / coverage:** No source has “all books worldwide” or universally accurate
prices/stock. Open Library coverage and cover availability vary; Google Books is strongest for
US/English titles and its terms restrict commercial/charging use. ISBNdb is broad but paid and
still incomplete for some regions/editions.

**Setup steps**
1. Open Library: none (optionally register your app). Docs: <https://openlibrary.org/developers/api>,
   covers: <https://openlibrary.org/dev/docs/api/covers>.
2. Google Books: create a Google Cloud project → enable Books API → create an API key → restrict
   it. Docs: <https://developers.google.com/books/docs/v1/getting_started>,
   <https://developers.google.com/books/docs/v1/using>.
3. ISBNdb (only if you choose paid): register, copy key from dashboard, send
   `Authorization: YOUR_KEY`. Docs: <https://isbndb.com/isbndb-api-documentation-v2>.

**Missing-data handling (already partly in code):** `BookCover` falls back to a gradient;
`getAuthorNames()` returns “Unknown author”; detail page hides absent ISBN/pages. Extend this to
any live source (null-safe rendering, “N/A” labels).

---

## 2. Book prices and availability

**What it needs to do:** distinguish **metadata/list price**, **ebook price**, **physical retail
price**, **supplier wholesale price**, **stock**, and **regional currency** — and never imply
universally accurate live prices.

**Which sources provide which**
- **Metadata/list price:** ISBNdb (list price), Google Books (sometimes), publisher data.
- **Retail price:** retailer APIs/affiliate feeds (region-specific), not Open Library.
- **Ebook price:** Google Books (paid-ebooks filter), retailer ebook APIs.
- **Wholesale/supplier price:** distributor/partner feeds (paid, B2B) — not public.
- **Stock/availability:** retailer/distributor inventory feeds or your own `inventory` table.
- **Currency/region:** depends on the retailer/source; most free sources are US-centric.

**Recommended for this prototype:** **do not** show live prices. Keep the mock
`price`/`salePrice` and label them clearly as demo prices. If you must show “real” data, use
ISBNdb list price (paid) or Google Books, and label currency + “indicative, not live.”

**Account / key / cost:** live pricing generally needs a **paid** source (ISBNdb Pro+ for
real-time multi-merchant pricing, or retailer/affiliate accounts). Free metadata sources do not
provide reliable retail/wholesale prices or stock.

**Where the credential lives:** **backend only** (retailer/ISBNdb keys are private).

**Free/mock enough?** **Yes** — mock prices are the correct choice for the prototype.

**Limitations:** Prices/stock are region- and time-dependent; free sources are incomplete and
often US-only. Never promise “all books” or “always in stock.”

**Setup:** none for mock. For real data, see §1 (ISBNdb/retailer accounts).

---

## 3. Accounts and sign-in

**What it needs to do:** let users register/sign in; protect cart/orders.

**Options**
- **Mock (current):** local user in `localStorage`; no password stored. [A]
- **Real, self-hosted (current backend):** JWT + bcrypt in `backend/src/services/auth.service.js`. [A]
- **Managed auth:** Supabase Auth, Clerk, Auth0, Firebase Auth.

**Recommended for this prototype:** keep the **mock** login for the UI demo; the **existing JWT
backend** is enough if you want real auth locally. Add a managed provider **only** if you deploy
and want social login/MFA.

**Account / key / cost (verified, current as of writing — reconfirm before use)**
- **Supabase Auth:** free up to **50,000 MAU**; Pro from **$25/mo**. Docs: <https://supabase.com/pricing>.
- **Clerk:** Hobby free up to **50,000 MRU/app** (3 seats, 7-day sessions, no MFA); Pro **$25/mo**
  ($20 annual). Docs: <https://clerk.com/pricing>.
- **Auth0 / Firebase:** free tiers exist but limits change — verify on their pricing pages.

**Where the credential lives:** publishable/client IDs may be in the frontend; **secret keys must
stay on the backend** (never in React/Vite, never committed).

**Free/mock enough?** **Yes** for the prototype.

**Limitations:** managed auth adds a dependency, data-residency considerations (e.g., Clerk is
US-hosted), and per-user pricing at scale.

**Setup:** mock = none. Managed = create project, configure redirect URLs, copy publishable key
(frontend) + secret key (backend env).

---

## 4. Cart and checkout

**What it needs to do:** prototype = simulate checkout with validation and an order record in
local state. Production = real payment, order records, tax, fraud checks, refunds.

**Prototype (recommended):** keep the current **simulated** checkout. It already validates the
shipping form, creates a local order, and labels itself “no real payment.” **Do not collect real
card details.**

**Production services (do NOT enable now)**
- **Payments:** Stripe (or PayPal). Stripe: account + API keys; **2.9% + 30¢** per US domestic
  card (no monthly fee); country eligibility required. Docs: <https://stripe.com/pricing>.
- **Tax:** Stripe Tax (Basic **0.5%/transaction** no-code, **$0.50/transaction** API; Complete from
  **$90/mo**), or TaxJar/Avalara (verify current pricing).
- **Fraud:** Stripe Radar (from **$10/mo**).
- **Refunds:** handled by the payment provider (Stripe refunds are free; original processing fee
  is not returned).

**Where the credential lives:** **all payment/tax/fraud keys are secret — backend only.** Never put
them in React/Vite. Use Stripe test mode + webhooks server-side.

**Free/mock enough?** **Yes** — mock checkout is the intended prototype behavior.

**Limitations:** real payments require a registered business, eligible country, tax registration,
and compliance; not appropriate for a college demo.

**Setup:** none for mock. Production would need a Stripe account, business/tax details, and
server-side webhook handling (out of scope).

---

## 5. Shipping and delivery

**What it needs to do:** prototype = show a tracking-style status (mock). Production = real labels,
rates, carrier tracking.

**Options (verified)**
- **Shippo:** API Starter free **30 labels/mo**, then **7¢/label**; tracking **2¢/track**.
  Docs: <https://goshippo.com/pricing/api>.
- **EasyPost:** free up to **3,000 labels/mo** (wallet), then per-label; tracking **$0.01–0.03**.
  Docs: <https://www.easypost.com/pricing>.
- **AfterShip:** tracking API on paid Premium (free plan has no API). Docs: <https://www.aftership.com/pricing>.
- **Carriers** (USPS/UPS/FedEx/DHL): direct accounts, rates/eligibility vary.

**Recommended for this prototype:** **none** — keep shipping as mock status text. Real carrier
integration is [C].

**Account / key / cost:** shipping APIs need an account + API key; postage/labels cost money;
carrier accounts need business verification.

**Where the credential lives:** **backend only.**

**Free/mock enough?** **Yes.**

**Limitations:** rates/coverage are country-specific; free tiers are small; real shipping needs a
business and carrier accounts.

**Setup:** none for mock.

---

## 6. Book images and static assets

**What it needs to do:** show covers; avoid broken/empty images; respect usage rights.

**Options**
- **Local generated covers (current):** CSS gradients in `BookCover.jsx` — no network, no rights
  issues. [A]
- **Open Library Covers:** free, hotlink `covers.openlibrary.org/b/isbn/{isbn}-S.jpg`; **do not
  crawl**; cache; add a courtesy link; rate-limited (~100 req/IP/5 min for non-ID/OLID). Docs:
  <https://openlibrary.org/dev/docs/api/covers>.
- **Google Books thumbnails:** from API results; follow Google terms.
- **Hosting:** the Vite `public/` folder (current `favicon.svg`) or a CDN/object storage.

**Recommended for this prototype:** keep **local/generated** covers (current). Optionally use Open
Library covers for realism, with attribution and caching.

**Account / key / cost:** Open Library covers: **no key, free**. Self-hosted: free.

**Where the credential lives:** n/a (public images). If you proxy covers, do it server-side.

**Free/mock enough?** **Yes.**

**Limitations:** cover availability varies; Open Library asks not to be used as a bulk/high-traffic
backend; respect each source’s terms.

**Setup:** none for local; for Open Library, replace `coverImageUrl` with the covers URL and add a
footer credit.

---

## 7. Email and notifications

**What it needs to do:** prototype = in-app toasts only (current). Production = order/receipt emails.

**Options (verified)**
- **Resend:** free tier ~**3,000 emails/mo (100/day)**; **requires a verified sending domain**.
  Docs: <https://resend.com/pricing>, <https://resend.com/docs/dashboard/domains/introduction>.
- **Twilio SendGrid:** free trial **100 emails/day for 60 days**; Essentials from **$19.95/mo**.
  Docs: <https://www.twilio.com/en-us/products/email-api/pricing>.
- **SMTP (Gmail/etc.):** possible but not for bulk; deliverability limits.

**Recommended for this prototype:** **none** — keep the current in-app toasts. Email is [C].

**Account / key / cost:** Resend/SendGrid need an account, a **verified domain** (SPF/DKIM), and an
API key. Free tiers are limited.

**Where the credential lives:** **backend only.**

**Free/mock enough?** **Yes.**

**Limitations:** free tiers are small; domain verification and DNS access are required; deliverability
depends on SPF/DKIM/DMARC.

**Setup:** none for mock.

---

## 8. Hosting / deployment

**What it needs to do:** serve the React app (and optionally the API + DB) over HTTPS.

**Options (verified, current — reconfirm)**
- **Frontend static:** Cloudflare Pages (free, effectively unlimited static), Vercel Hobby (free,
  **non-commercial only**), Netlify Free (**300 credits/mo**), GitHub Pages.
- **Backend (Node/Express):** Render free web service (**spins down when idle**), Railway, Fly.io,
  or a VPS.
- **Database (PostgreSQL):** Supabase (free 500 MB, pauses after 1 week idle), Neon (verify free
  tier), Render Postgres (verify), or your Docker Postgres.
- **Domain + HTTPS:** registrar + free TLS via the host (Let’s Encrypt).

**Recommended for this prototype:** **frontend only** on **Cloudflare Pages** or **Vercel Hobby**
(free, HTTPS). Keep the backend/DB local (Docker) — no hosting needed for the demo.

**Account / key / cost:** hosting accounts are free at prototype scale; a custom domain costs a
small annual fee (optional). Vercel Hobby is non-commercial.

**Where the credential lives:** host env vars are server-side; never commit `.env`.

**Free/mock enough?** **Yes** — local `npm run dev` is enough; hosting is optional polish.

**Limitations:** free tiers have caps/idle rules; Vercel Hobby forbids commercial use; DB free tiers
pause/expire.

**Setup:** push repo → import into Cloudflare Pages/Vercel → set build `npm run build`, output
`frontend/dist`.

---

## 9. Monitoring, analytics, backups, security

**What it needs to do:** prototype = optional. Production = error tracking, analytics, backups,
secrets management.

**Options (verified)**
- **Error monitoring:** Sentry Developer plan **free** (1 user, **5,000 errors/mo**, 30-day
  retention). Docs: <https://sentry.io/pricing>.
- **Analytics:** Vercel/Netlify built-in analytics, Plausible, or GA4 (verify terms/consent).
- **Backups:** managed DB backups (Supabase Pro+), or `pg_dump` locally.
- **Security:** HTTPS, secrets in env (not Git), rate limiting (already in backend), input
  validation (zod, already), least-privilege DB user.

**Recommended for this prototype:** **none required.** Optionally add Sentry free for the frontend.

**Account / key / cost:** Sentry free account + DSN (DSN is a public client key; keep the auth
token server-side). Backups free if local.

**Where the credential lives:** DSN can be public; **tokens/secrets backend only.**

**Free/mock enough?** **Yes.**

**Limitations:** free Sentry is 1 user/5k errors; analytics may need cookie consent (GDPR/CCPA).

**Setup:** none required; optional Sentry = create project, add DSN.

---

## 10. Smallest sensible external set for the prototype

**Recommended minimum (all free, most optional):**
1. **Local mock data + generated covers** (already done) — no account.
2. **Frontend hosting (optional):** Cloudflare Pages or Vercel Hobby — free.
3. **(Optional) Open Library covers** — free, no key, add attribution.
4. **(Optional) Sentry free** — error visibility.

**Everything else stays mocked/local.** You do **not** need any paid service, API key, or business
account for the demo.

## 11. What you must create/configure yourself

- A **Google Cloud project + API key** — only if you add Google Books.
- A **Cloudflare/Vercel account** — only if you host the frontend.
- A **Supabase project** — only if you switch auth/DB to managed.
- A **Resend/SendGrid account + verified domain** — only if you add email.
- A **Stripe account + business/tax details** — only for real payments (not for this prototype).
- A **domain name** — optional.
- **Secrets** go in backend `.env` (git-ignored), never in React/Vite or Git.

## 12. Conflicts / discrepancies with existing repo & docs

- **`PROJECT-STRUCTURE.md`** still calls the project “BookVerse” and “blank scaffold.” This is
  **outdated**; the code is “Nexora” with a React frontend + Express backend. (Docs vs code
  conflict — code wins.)
- **`README.md` / `SYNOPSIS.md`** state “no external services / no API keys.” This is **accurate**
  for the current code; this document does not change that. Adding any provider below would be a
  **future** change and would require updating those docs.
- **Backend static serving** (`backend/src/app.js`) points at the `frontend/` root, but the UI is
  now a Vite app. Run the UI via `npm run dev` in `frontend/`; the backend is for the API/DB only.
  (Minor code/doc mismatch; not a blocker for the demo.)
- **Covers:** docs say “CSS-generated”; `BookCover.jsx` confirms `coverImageUrl` is `null`. If you
  adopt Open Library covers, update the docs and add attribution.
- **Prices:** mock `price`/`salePrice` are demo values, not live/retail/wholesale — do not present
  them as real.

## 13. Accuracy & safety notes

- **No real payment details** are collected in the prototype; checkout is simulated and labeled.
- **No secrets in React/Vite**; all private keys (ISBNdb, Stripe, email, shipping) belong on the
  backend and in git-ignored `.env`.
- **No “all books / exact prices / live stock” claims** — coverage and accuracy vary by source and
  country.
- **Provider details change.** Prices/quotas above were checked against the linked official pages
  while writing; **reconfirm** before relying on any free tier or price.
- **This task did not integrate anything.** No code, env, or behavior was changed except adding
  this document.

---

### Official documentation index

- Open Library API: <https://openlibrary.org/developers/api> · Covers: <https://openlibrary.org/dev/docs/api/covers>
- Google Books API: <https://developers.google.com/books/docs/v1/getting_started> · <https://developers.google.com/books/docs/v1/using>
- ISBNdb: <https://isbndb.com/isbn-database> · API: <https://isbndb.com/isbndb-api-documentation-v2>
- Stripe: <https://stripe.com/pricing> · Country availability: <https://support.stripe.com/questions/stripe-feature-availability-by-country>
- Supabase: <https://supabase.com/pricing> · Auth: <https://supabase.com/docs/guides/auth>
- Clerk: <https://clerk.com/pricing>
- Shippo: <https://goshippo.com/pricing/api> · EasyPost: <https://www.easypost.com/pricing> · AfterShip: <https://www.aftership.com/pricing>
- Resend: <https://resend.com/pricing> · Domains: <https://resend.com/docs/dashboard/domains/introduction> · SendGrid: <https://www.twilio.com/en-us/products/email-api/pricing>
- Vercel: <https://vercel.com/pricing> · Netlify: <https://www.netlify.com/pricing> · Render: <https://render.com/pricing> · Cloudflare Pages: <https://pages.cloudflare.com/>
- Sentry: <https://sentry.io/pricing>