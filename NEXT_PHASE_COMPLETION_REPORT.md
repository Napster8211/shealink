# SheaLink Next Implementation Phase Report

## Scope

Implemented the next phase from `pasted_content_3.txt` without changing the existing React 19 + TypeScript + Vite 7 + Express + tRPC 11 + Drizzle + MySQL + Tailwind stack.

## Milestone status

| Milestone | Status | Evidence |
|---|---|---|
| Complete batch genealogy | Implemented, not fully tested | Transactional warehouse contribution and processing procedures; multiple inputs/outputs; reconciliation; pure forward/backward graph tests |
| Complete product passports | Partially implemented | Published-batch public query remains connected; full product-lot history aggregation and separate-device browser acceptance remain |
| Real evidence uploads | Implemented, not fully tested | Authenticated `/api/evidence/upload` stores actual bytes through private storage; batch and processing-event metadata tables; validation and private-key boundary |
| Complete inventory and POS | Implemented, not fully tested | Transactional stock-in and `pos.completeSale`; multi-line totals, discount validation, stock conditional deduction, stock movement ledger, idempotent request table |
| Complete offline synchronisation | Implemented, not fully tested | IndexedDB queue/media persistence and server `sync.replayCollection`; replay marks synced only after server persistence and retains failed/conflict records |
| Buyer and review workflows | Implemented, not fully tested | Protected supplier enquiry retrieval/status, reviewer-only review creation/history, product/customer APIs |

## Files changed

- `drizzle/schema.ts`
- `drizzle/0004_next_avengers.sql`
- `drizzle/meta/0004_snapshot.json`
- `server/routers.ts`
- `server/_core/index.ts`
- `server/services/traceability.ts`
- `server/services/pos.ts`
- `server/workflows.test.ts`
- `server/authorization.ts`
- `server/authorization.test.ts`
- `client/src/lib/offlineQueue.ts`
- `client/src/pages/Home.tsx`

## Database changes

Migration 0004 adds:

- Processing-event evidence metadata.
- Review history records.
- Sale request idempotency records.
- A processing-event association on existing batch evidence metadata.

The existing 0003 organisation/sourcing/traceability/commerce foundation remains intact. No destructive migration was introduced.

## Implemented APIs

### Traceability

- `warehouse.list`
- `warehouse.create`
- `warehouse.contribute`
- `processing.create`
- `processing.inputs`

`warehouse.contribute` validates that the collection record belongs to the same organisation, prevents contribution quantities from exceeding the original collection quantity, preserves the collection record, and updates the aggregate warehouse quantity in a transaction.

`processing.create` accepts multiple input batches and multiple output lots in one transaction. It calculates input/output totals and stores `matched` or `difference_flagged` reconciliation status.

### Evidence

- `POST /api/evidence/upload`
- `evidence.register`

The upload route authenticates the request, checks organisation membership and `evidence.write`, validates MIME type and file size, stores actual bytes using the private storage helper, and records either batch or processing-event metadata. It does not expose private storage keys through public URLs.

### Inventory and POS

- `products.create`
- `products.list`
- `inventory.stockIn`
- `inventory.history`
- `customers.create`
- `customers.list`
- `pos.completeSale`

`pos.completeSale` performs sale request idempotency, sale creation, conditional stock deduction, sale-item creation, stock-out movement creation, and completion status inside a database transaction. A failed stock condition throws and rolls back the transaction. Failed payment status does not deduct stock.

### Buyer and review

- `enquiries.supplierList`
- `enquiries.updateStatus`
- `reviews.create`
- `reviews.history`

Review creation requires the server-side `review` permission and does not grant external verification status.

### Offline

- `sync.enqueue`
- `sync.replayCollection`
- `replayOfflineQueue()` client helper

The replay helper marks records `synced` only after the sender confirms success. Failed and conflict items remain in IndexedDB for retry or resolution. The server replay path uses client IDs and the existing organisation/client uniqueness boundary to prevent duplicate collection records.

## Tests added

`server/workflows.test.ts` covers:

- Three collectors contributing to two source batches.
- Merged batch inputs flowing to a finished lot.
- Backward lot-to-contribution traceability.
- Forward contribution-to-lot traceability.
- Reconciliation difference flags.
- Contribution quantity validation.
- Multi-line POS calculations.
- Insufficient-stock rejection.
- Correct stock deduction.

The existing authorisation tests continue to cover role permission and cross-organisation membership denial behavior.

## Commands executed

```text
DATABASE_URL='mysql://root:root@127.0.0.1:3306/shealink' pnpm drizzle-kit generate
pnpm check
pnpm test
pnpm build
```

Results:

- TypeScript: passed.
- Tests: **24 passed, 0 failed** across 5 test files.
- Production build: passed.
- Drizzle migration generation: passed.

The Vite build retains a non-blocking existing warning about `/api/platform/config.js` being a non-module script.

## Known limitations

The project still needs a configured MySQL database, authenticated organisation account and private storage credentials for live database/evidence acceptance. The existing large `Home.tsx` visual demo remains primarily seeded/local-state driven and has not yet been fully replaced with live tRPC hooks for every new workflow. Therefore this report does not claim full browser end-to-end completion.

The next UI integration pass should add authenticated screens for warehouse contribution, processing event creation, product-lot history, live evidence upload progress/retry/replacement, inventory/POS, supplier enquiry retrieval, reviewer actions, and automatic online replay. A genuine browser offline/reconnect run and concurrent MySQL sales test require a configured persistent database and browser test environment.

## Milestone 3 frontend integration update

The requested integration map is saved in `INTEGRATION_MAP.md`. A new live organisation workspace is available at `/app/operations` and is linked from the existing supplier navigation as **Live operations**. It preserves the existing visual design rather than replacing the application.

The live workspace consumes the existing tRPC procedures for organisation membership, collectors, collection records, warehouse batches, products, stock-in, supplier enquiries, review history, sync acknowledgement and server-confirmed collection replay. It shows live database counts, loading/disabled mutation states, empty states, success notifications, organisation setup, collector registration, sourcing capture, warehouse creation, product creation and stock-in.

`replayOfflineQueue()` is now connected to the live workspace lifecycle and browser `online` event. Manual **Sync now** is available. Items remain failed/conflict records until the server confirms persistence.

The existing seeded marketplace/passport/dashboard demo remains intentionally available for unauthenticated or unconfigured sessions. It is not reported as the authoritative source for operational records. Full browser acceptance still requires a configured session, MySQL database, storage credentials and a browser test environment.
