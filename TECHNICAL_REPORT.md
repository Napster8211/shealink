# SheaLink technical report

## Executive summary

SheaLink is delivered as a responsive, demonstration-ready MVP for digital shea traceability and market access. It presents a coherent supplier-to-buyer journey instead of disconnected screens: a supplier can create a batch, move through a three-stage evidence workflow, save a draft or queue work offline, publish a product passport with a QR code, and see buyer enquiries. A buyer can browse published demonstration batches, filter the catalogue, open a passport and begin an enquiry. The experience is intentionally transparent about demo mode, self-reported data and what is not independently verified.

## Implemented

The public landing page explains the trust-to-market problem, the three-step traceability model, processor and buyer benefits, and the distinct trust statuses. The supplier workspace includes dashboard metrics, recent batches, activity, batch management, a supplier profile with private-document treatment, batch creation/editing, optional evidence stages, offline sync centre, enquiry management and an AI assistant view. The buyer workspace includes a marketplace with search, region filtering, product cards, evidence counts, passport navigation and enquiry entry points. A reviewer-ready dashboard shows the review queue without inventing external partners or verification claims.

The batch workflow supports draft, pending-sync, published and sold-out style records, unique batch references, origin details, dates, processing method, quantity, unit, indicative price and currency. Evidence is organized into exactly three optional stages: Processing, Finished product and Packaging. Each stage can be skipped, saved for later and queued locally in the demo; the interface communicates that missing evidence does not automatically make a supplier untrustworthy.

The product passport displays the product image, batch reference, supplier, location, dates, method, quantity, indicative price, stage-by-stage evidence availability, trust status and a clear disclaimer. It includes a demonstration QR code pointing to the passport URL pattern and a download action placeholder that is clearly handled as demo behavior. Private supplier identity documents are never rendered in the public passport.

Offline-first foundations are included through local browser persistence, a service worker, installable manifest, offline simulation, Pending Sync state, Syncing state, Synced state, manual Sync now, retry-preserving behavior and duplicate-prevention language. The current fallback uses localStorage for easy execution without an external database; the relational schema includes sync logs and media upload status for the production integration seam.

## Database and backend preparation

`drizzle/schema.ts` defines users, supplier profiles, supplier documents, batches, batch evidence, batch verification, buyer enquiries and sync logs. The generated migrations are `drizzle/0001_jittery_giant_girl.sql` and `drizzle/0002_milky_ben_urich.sql`; the latter adds explicit foreign keys connecting records to their owners and parent batches. The initialized Express/tRPC server remains available with `/api/health`, the platform authentication contract and the managed database connection helper. The current pitch UI deliberately uses demo-mode browser persistence so it remains usable when database/auth/storage credentials are not configured.

## Test and validation evidence

The following checks passed in the final workspace:

- `pnpm check` — TypeScript completed with no errors.
- `pnpm test` — 2 test files and 8 tests passed, including platform/auth starter coverage and SheaLink trust/evidence contract tests.
- `pnpm build` — Vite frontend and bundled Express server completed successfully.
- `GET /api/health` — returned `{ "status": "ok" }`.
- `GET /manus-routes.json` — returned the declared application route manifest.
- Drizzle generation — produced the two feature migrations and recognized all eight application tables, indexes and foreign keys.

## Demo mode and external credentials

The application is explicitly labelled Demo mode. Records are persisted in the browser so the demonstration does not depend on a live database. The QR image uses a public QR-generation URL for the demonstration. The upload surface queues a local demo action and does not claim that bytes reached cloud storage. The AI assistant returns deterministic grounded demo copy and states that it is not connected to a live model. The currency display uses the supplier-entered GHS amount and labels it indicative; there is no live exchange-rate provider connected. Enquiries are saved/displayed in the demo UI and do not send email, WhatsApp or other external messages.

A production deployment would require managed OAuth session validation, server-backed CRUD procedures with role and ownership enforcement, object-storage presigning and private-document access routes, actual QR-file generation/download, live exchange-rate data, a configured LLM service and a real sync API. No secret API key is committed to the repository; `.env.example` documents the available integration seams.

## How to run locally

From `/home/ubuntu/shealink`:

```bash
pnpm install
pnpm check
pnpm test
pnpm dev
```

Then open `http://localhost:3000`. For a managed database, set `DATABASE_URL` through the platform environment and use `pnpm db:push` after reviewing the checked-in migrations. For a production bundle, run `pnpm build` followed by `pnpm start`; the server honors `PORT` and exposes `/api/health`.

### Windows installation note

The repository was adjusted after a Windows setup log showed that `pnpm` was unavailable and npm rejected the old `@builder.io/vite-plugin-jsx-loc` peer range against Vite 7. The optional debug plugin has been removed, unused legacy dependency `add` has been removed, and `cross-env` now makes the `dev` and `start` scripts work in PowerShell. Windows users can run `corepack enable`, `corepack prepare pnpm@10.18.0 --activate`, then `pnpm install`; standard `npm install` also succeeds from the cleaned manifest.

## How to demonstrate the complete pitch journey

1. Open the landing page and choose **Open demo** as Supplier.
2. From the dashboard, choose **Create new batch**.
3. Enter product name, type, community, quantity, price and description.
4. Continue through Processing, Finished product and Packaging; use the upload zones to show that evidence is optional and queued locally.
5. Publish the batch online, or turn on Offline simulation and save it as Pending Sync.
6. Open the generated passport and show the batch reference, QR code, traceability record, evidence timeline and trust disclaimer.
7. Open Marketplace, search/filter by region, and open the published product passport as a buyer.
8. Use the enquiry action, then open Enquiries from the supplier sidebar to show the saved conversation.
9. Open Offline centre, use Sync now on a pending record and show the state transition to Synced.
10. Open AI assistant and show a grounded description response labelled Demo assistant.
11. Open Verification dashboard to show the future reviewer workflow and the separation between Evidence attached and Reviewed.

## Known limitations and next production steps

This delivery focuses on the core workflow and tested demo reliability. Live role onboarding, real server-backed marketplace/enquiry persistence, row-level security enforcement, real multimedia transfer, background sync APIs, external reviewer permissions and live integrations remain production steps rather than being represented as complete. The README documents these boundaries so the project can be evaluated honestly.

## Latest QA fixes

The application route switch now sends `/app/*` paths through the Home route controller, so direct dashboard, marketplace, passport and offline URLs render the application instead of the not-found screen. The landing hero now uses a generated shea-nut and creamy shea-butter product image rather than unrelated grass imagery. Direct HTTP checks returned 200 for `/app/dashboard`, `/app/marketplace`, `/app/passport/SL-2026-041` and `/app/offline`, and visual screenshots confirmed the repaired pages render.

## Key files

`client/src/pages/Home.tsx` contains the feature-complete demo interface. `client/src/index.css` contains the visual system and responsive layouts. `drizzle/schema.ts` and `drizzle/*.sql` contain the relational schema and migrations. `client/public/manifest.webmanifest`, `client/public/sw.js` and `client/public/manus-routes.json` provide the PWA shell. `README.md`, `.env.example`, `plan.md` and `TODO.md` document the project and next integration work.
