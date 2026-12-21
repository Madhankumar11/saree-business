# Saree shopping & catalogue website

Next.js 16 (React 19, Tailwind CSS 4), REST API route handlers, MongoDB (Mongoose), image processing with sharp.

## Run it

Requirements: Node.js 20.9+ and MongoDB running locally (or a MongoDB Atlas connection string).

```bash
npm install
npm run setup    # creates .env.local with a random session secret and admin password
npm run seed     # imports the catalogue and images; safe to run again
npm run build
npm start        # http://localhost:3100
```

For development use `npm run dev` instead of build/start. Admin panel: `/admin`, using `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env.local`.
Changing those values later does not change an existing account; setting a new `ADMIN_EMAIL` and running `npm run seed` adds another admin.

## First things to do in the admin panel

1. **Settings:** brand name, WhatsApp number (with country code), phone, email, address, social links, About text.
2. **Products:** tick sarees, then use the bulk bar to set price, fabric, length, occasions or availability for many at once.
   Until a price is set a saree shows "Price on request"; until availability is set it shows "Check availability".
3. **Labels:** mark real best sellers. The Best Sellers section stays hidden on the home page until at least one is marked.
4. Check the New Arrival / Featured / Trending picks. The import chose them automatically.
5. Add testimonials only from real customers.

Check product names and colour tags: they were written by looking at the photographs.

## Catalogue source

* The 8 ZIP files held 127 files: 112 unique photos (one ZIP repeated another's 15).
* Originals are in `assets/originals/<design>/`; `data/catalog.json` maps them to 108 products in 19 design categories.
* Two views of the same saree are grouped (Ivory Bottle Green Floral Jaal, Blush Pink Rose Self Weave).
* Two "all colours" photos are added to every Parrot Border product.
* Processed 400/800/1200px WebP files are stored in MongoDB (not upscaled).

## Structure

| Path | Purpose |
|---|---|
| `app/(store)` | Storefront pages |
| `app/admin` | Admin panel |
| `app/api` | REST API (`/api/admin/*` requires sign-in) |
| `app/media` | Serves processed images with long-term caching |
| `components` | Reusable UI |
| `lib` | Database models, queries, auth, image processing |
| `scripts` | Setup, seed, end-to-end test |

Collections: users, products, categories, orders, orderitems, carts, wishlists, enquiries, settings.
Carts and wishlists are tied to an anonymous browser cookie; there are no customer accounts.

## Payments

**Online payment is not integrated.** Checkout records an *unpaid* order and says so to the customer.
To add a gateway (for example Razorpay or Stripe): create the payment on the server from the order total,
verify the gateway's signed webhook, and only then set `paymentStatus: 'paid'` (see `app/api/orders/route.js`).
Orders are not emailed or messaged to you; check Admin > Orders.

## Test

With the server running: `npm run test:e2e`. It creates temporary records and removes them afterwards,
and briefly changes store settings, so run it against a development database, not the live shop.

## Deploy to Vercel

Products and photos are both stored in MongoDB, so no separate file storage is needed.

1. Push this repository to GitHub and import it in Vercel (framework: Next.js).
2. Under Settings → Environment Variables add:
   * `MONGODB_URI`: your Atlas connection string (the database `saree-store` is used if none is named).
   * `SESSION_SECRET`: the value from your `.env.local`.
   * `NEXT_PUBLIC_SITE_URL`: the site's public address, e.g. `https://your-site.vercel.app`.
3. In Atlas → Network Access, make sure Vercel can connect (`0.0.0.0/0`, protected by a strong password).
4. Deploy. After changing environment variables, redeploy.

The catalogue and admin account are already in the database; do not run the seed on Vercel.
