# SheaLink delivery checklist

## Functional application
- [ ] Landing page explains trust, traceability and market access and offers supplier/buyer CTAs.
- [ ] Demo authentication supports supplier and buyer role entry without pretending to be a live external identity provider.
- [ ] Supplier dashboard shows batches, publication state, sync state, enquiries and recent activity.
- [ ] Supplier can create, save draft, edit and publish a batch with the required origin, processing, quantity, price and availability fields.
- [ ] Evidence workflow has exactly three optional stages: Processing, Finished product and Packaging, with previews and skip/save-later behavior.
- [ ] Published batches receive a unique reference, public passport route and QR representation.
- [ ] Trust statuses remain distinct: Self-reported, Evidence attached, Reviewed and Externally verified.
- [ ] Buyer marketplace supports product type, region and availability filtering and opens a product passport.
- [ ] Buyer enquiry form persists into the demo supplier view.
- [ ] Offline centre supports Online/Offline simulation, Pending Sync, Syncing, Synced and Sync Failed states, manual Sync Now and local persistence.
- [ ] AI assistant and currency conversion are labelled demo utilities when live credentials/data are unavailable.
- [ ] Reviewer dashboard is a reviewer-ready structure and does not invent external partners or claims.

## Engineering and delivery
- [ ] Relational schema includes users, supplier profiles/documents, batches, evidence, verification, enquiries and sync logs.
- [ ] PWA manifest, service worker and route manifest are included.
- [ ] README, `.env.example`, migrations and tests explain local setup, deployment, demo mode and limitations.
- [ ] `pnpm check`, `pnpm test`, `pnpm build` and HTTP health/route checks pass.
- [ ] Complete source, report and ZIP are delivered.
