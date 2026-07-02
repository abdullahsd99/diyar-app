# Diyar backend

Express + SQLite (via Node's built-in `node:sqlite`) backend for the Diyar
customer app: request persistence, request-based chat, suppliers,
quotations, payments, commission, and the internal admin chat inbox.

## Run

```bash
npm install
npm run dev            # http://localhost:4000, auto-seeds categories/subcategories/suppliers on first boot
```

The customer app (`../app`) proxies `/api` to this server in dev — run both
side by side (`npm run dev` in `app/` too).

## Admin inbox

`http://localhost:4000/admin/chats` — view every request's chat, manually
assign it to a matching supplier, reply on the workshop's behalf (there's no
supplier self-serve portal yet), send the official quotation, and mark work
ready for delivery.

Protected by HTTP Basic Auth. Defaults to `admin` / `diyar-admin` — **set
real credentials before this is exposed anywhere but localhost**:

```bash
ADMIN_USER=yourname ADMIN_PASSWORD=a-real-password npm run dev
```

## Data

SQLite file at `data/diyar.sqlite` (gitignored). Delete it to reset to a
freshly-seeded state. Schema lives in `src/db/schema.sql`; seed data
(categories, subcategories, demo suppliers, one demo customer) in
`src/db/seed.ts`.

## Known v1 limitations

- Single hardcoded demo customer, no login/session auth on the customer
  side. Every `/api/requests*` call is scoped to that one seeded customer.
- No real payment gateway — deposit/final payments are marked `paid`
  immediately on confirmation, no Moyasar/Tap/etc. integration.
- No supplier self-serve portal — admin relays quotations and workshop
  replies through `/admin/chats` on the supplier's behalf.
- Admin auth is a single shared Basic Auth credential, not per-staff
  accounts.
