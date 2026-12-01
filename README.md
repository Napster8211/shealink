# SheaLink

SheaLink is a responsive demonstration MVP for digital shea traceability and market access. It is designed around women-led processors and cooperatives in Northern Ghana and shows how batch records, optional evidence, QR passports, buyer discovery and offline capture can fit together.

## Run locally

Use Node 20+ and pnpm 10.18.0. From the repository root:

```bash
pnpm install
pnpm check
pnpm test
pnpm dev
```

Open `http://localhost:3000`. The application server exposes `GET /api/health`. The database schema is defined in `drizzle/schema.ts`; when a managed `DATABASE_URL` is available, run `pnpm db:push` to generate/apply migrations. The browser demo works without a database and stores demo records in localStorage so the pitch journey is reliable.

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

The delivered UI is honest demo mode: local browser persistence is active, QR images use a generated public QR URL for demonstration, and no external email, WhatsApp, AI or exchange-rate integration is claimed. Uploaded evidence is queued as a local demo action rather than silently pretending to have reached cloud storage. The schema and server starter are ready for the next integration step using managed database, authenticated tRPC procedures and private/public object-storage paths.

Supplier identity documents are private by default and are not rendered in public passports. Trust statuses remain distinct: Self-reported, Evidence attached, Reviewed and Externally verified. No fictional partner or independent certification is presented as real.

## Deployment

The initialized Webdev project includes the managed server/database configuration, Dockerfile and `/api/health`. Build with `pnpm build`; run the production bundle with `pnpm start`. For a managed Webdev checkpoint, keep changes in the project repository and use the platform’s canonical Git flow. Configure external integrations through environment secrets rather than committing keys.

## Known limitations

The MVP prioritizes the complete pitch workflow and responsive UX over production integrations. Live OAuth role onboarding, server-backed CRUD, RLS enforcement, presigned media uploads, real QR file downloads, live exchange rates and a live LLM require the corresponding managed credentials/services. The offline architecture includes a service worker, local queue model and retry simulation; the current persistence fallback is browser localStorage so it remains easy to run in an unconfigured environment.
