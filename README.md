# Meeraj Store — Next.js migration

The Shopify Dawn theme source files remain in `layout/`, `sections/`, `snippets/`, and `templates/` as a reference. The original standalone HTML files are preserved; Next.js serves their page copies from `content/storefront/`, with the existing Meeraj CSS, JavaScript, typography, product art, policies, WhatsApp flow, and responsive layout. Shopify APIs and checkout are not used.

## Requirements

- Node.js 20.9 or newer (Node 24 recommended)
- MongoDB 7+ locally, or a MongoDB Atlas connection string
- npm

## Setup

```powershell
npm install
Copy-Item .env.example .env.local
```

Edit `.env.local` and set `MONGODB_URI` and a unique `AUTH_SECRET` (at least 32 random characters). MongoDB local example:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/meeraj
AUTH_SECRET=replace-with-a-long-random-secret
NEXT_PUBLIC_SITE_URL=http://localhost:3000
PAYMENT_PROVIDER=mock
```

Start MongoDB, then migrate the existing SQLite catalog and order history:

```powershell
npm run db:migrate
```

The migration reads `data/meeraj.sqlite3` in read-only mode, imports actual product prices and stock, categories, orders, and order line snapshots, and can be run again safely. Legacy customer contact details are preserved inside their orders. They are not converted to login accounts because the old database has no password hashes. New user accounts can register normally.

Start the application:

```powershell
npm run dev
```

Open `http://localhost:3000`. The existing `.html` links (including `products.html` and policy pages) route through Next.js, and `/admin` and `/account` provide admin/customer screens.

## Administrator access

Register a customer account at `/account`, then grant it administrator access from the project terminal:

```powershell
npm run admin:promote -- your-email@example.com
```

Sign in at `/admin`. Admin APIs enforce the signed, HTTP-only session role server-side. Never expose the admin email/password or `AUTH_SECRET` in client code.

## MongoDB collections

Mongoose models create/use `users`, `customers`, `products`, `categories`, `collections`, `orders`, `carts`, `reviews`, `coupons`, `addresses`, `banners`, and `settings`. Schemas use timestamps, references, validation, unique keys, and query indexes. Products, customers, categories, and orders are migrated from the project's SQLite database; review/coupon/banner/settings collections start empty because no such records existed in the source store.

## Features and payment

- Original home, products, about, contact, and legal pages retain the source storefront presentation and browser cart/WhatsApp interaction.
- Product API supports text search, category, price bounds, and price sorting. MongoDB is the live catalog and order store after migration.
- Registration/login use bcrypt password hashing and signed HTTP-only JWT cookies. Account endpoints expose profile, addresses, wishlist, and order history.
- Order requests are validated server-side and store price snapshots and `pending_confirmation` status. The current Meeraj business flow confirms availability, delivery, and payment with the customer on WhatsApp.
- `PAYMENT_PROVIDER=mock` is a payment-ready placeholder; it does not collect or store card data or claim a payment is captured. Configure a real provider before accepting online payments.
- Optional Cloudinary keys enable the admin-only signed upload endpoint at `/api/cloudinary/sign`; credentials remain on the server.
- Admin APIs support overview, product/category/collection CRUD, order status changes, customers, coupons, banners, settings, and review moderation.

## Validation

```powershell
npm run typecheck
npm run build
```

`/api/health` reports whether MongoDB is reachable. A live MongoDB URI is required to test database-backed registration, checkout/order creation, admin actions, and data migration. Keep `.env.local` private and back up MongoDB securely.
