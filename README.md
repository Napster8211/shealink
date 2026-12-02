# SheaLink

SheaLink is an integrated traceability, shea business management and market-access platform for women-led processors and cooperatives in Northern Ghana. It preserves the React 19 + TypeScript + Vite + Express + tRPC + Drizzle + MySQL architecture and connects sourcing, genealogy, public passports, marketplace enquiries, inventory and offline capture.

## Run locally

Use Node 20+ and pnpm 10.18.0. From the repository root:

```bash
pnpm install
pnpm check
pnpm test
pnpm dev
```

Open `http://localhost:3000`. The application server exposes `GET /api/health`. The database schema is defined in `drizzle/schema.ts`; when a managed `DATABASE_URL` is available, run `pnpm db:push` to generate/apply migrations. The visual demo still runs without a configured database, while the server exposes organisation-scoped tRPC procedures and the MySQL schema/migration provide the production persistence boundary.

### Windows PowerShell

If PowerShell says `pnpm` is not recognized, enable the Node package manager shim once and reopen PowerShell:

```powershell
corepack enable
corepack prepare pnpm@10.18.0 --activate
pnpm install
pnpm check
pnpm test
pnpm dev
```

The repository also supports npm. The JSX-location debug plugin was removed because its old Vite peer range conflicted with Vite 7, and the scripts now use `cross-env` so `NODE_ENV` works on Windows:

```powershell
npm install
npm run check
npm test
npm run dev
```

## Demonstration journey

Open the landing page and choose **Open demo** as a supplier. From the dashboard, create a batch, move through the four-step record/evidence workflow, save online or queue it in offline simulation, then open its passport. Switch to **Marketplace** to browse published demonstration batches, inspect a passport, and use the enquiry action. The **Enquiries** view shows a demo conversation. **Offline centre** demonstrates Pending Sync and Sync now. **AI assistant** is intentionally labelled demo mode.

## What is and is not connected

The delivered UI retains a clearly labelled demo path for unconfigured environments. The backend now includes server-enforced organisation membership/roles, collectors, collection records, public batch discovery/passports, enquiries and idempotent sync queue records. Browser offline capture uses IndexedDB with blob-backed media rather than data URLs; server sync requires a configured database and authenticated session. Email, WhatsApp, SMS, live AI, live FX and payment verification remain unavailable until their credentials are configured.

Supplier identity documents are private by default and are not rendered in public passports. Trust statuses remain distinct: Self-reported, Evidence attached, Reviewed and Externally verified. No fictional partner or independent certification is presented as real.

## Deployment

The initialized Webdev project includes the managed server/database configuration, Dockerfile and `/api/health`. Build with `pnpm build`; run the production bundle with `pnpm start`. For a managed Webdev checkpoint, keep changes in the project repository and use the platform’s canonical Git flow. Configure external integrations through environment secrets rather than committing keys.

## Known limitations

Remaining limitations are explicit: the current visual dashboard still uses seeded sample records when no database session is available; full authenticated CRUD coverage for every planned commerce screen, live FX retrieval, AI provider calls, Paystack verification/webhooks and production browser integration testing require configured services. The schema is additive and migrations are non-destructive; apply 0003 after the existing migration history.

## Current server-backed foundation

The additive migration `drizzle/0003_fixed_doctor_faustus.sql` introduces organisations, memberships and invitations; collectors, sourcing locations and collection records; warehouse batches, contributions, processing inputs/outputs and product lots; evidence metadata; products, inventory, stock movements, customers, sales, sale items and expenses; sync idempotency records; audit logs; FX-rate provenance; and Paystack-shaped subscriptions/payments. `server/authorization.ts` is the shared permission boundary. Frontend role switches are presentation only and are not trusted by the API.

The implemented tRPC procedures include `organisations`, `collectors`, `collectionRecords`, public `marketplace` discovery/passport/enquiry operations, and idempotent `sync.enqueue`. Protected procedures verify the authenticated user’s membership in the supplied organisation before reading or writing records. No buyer contact channel is claimed unless an external delivery integration is configured.
