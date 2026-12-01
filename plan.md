# SheaLink implementation plan

## Product approach
SheaLink will be a responsive React/Express/tRPC/Drizzle web app with a polished public landing page and two coherent demo journeys: supplier operations and buyer discovery. The MVP uses a clearly labelled demo data mode backed by localStorage so the full pitch flow works without external credentials, while the relational schema and server router establish the production integration seam.

## Design direction
- **Possible styles:** Ghanaian trade ledger (0.06); editorial agritech journal (0.08); quiet luxury co-operative commerce (0.05).
- **Chosen movement:** quiet luxury co-operative commerce, with warm cream surfaces, forest-green navigation, shea-gold accents and tactile card edges.
- **Core principles:** trust through visible provenance; mobile-first clarity; human-scale commerce; explicit uncertainty labels.
- **Color philosophy:** forest green signals stewardship and confidence, cream reflects shea butter and paper records, gold marks value and progress, charcoal keeps dense operational data readable.
- **Layout paradigm:** an editorial split-screen shell with a persistent rail on desktop, bottom navigation on mobile, and generous asymmetrical hero/metric compositions instead of dense admin grids.
- **Signature elements:** a shea-seed dot mark, “trust trail” timeline, and gold-edged passport cards.
- **Interaction philosophy:** every primary action returns visible status; drafts are safe; evidence is optional; offline state is always legible.
- **Animation:** restrained 180–260ms fades and slide-ins; no decorative looping motion.
- **Typography system:** Plus Jakarta Sans for UI and data, with Georgia-style serif moments for editorial headings.
- **Brand essence:** SheaLink turns documented shea production into buyer confidence and market access. Warm, credible, practical.
- **Brand voice:** “Proof that travels with the batch.” and “Show the work. Open the market.”
- **Wordmark:** compact seed-shaped dot beside a linked S/L monogram.
- **Signature brand color:** Forest Ink `#173B2C`.

## Structure
- `client/src/App.tsx`: route shell and feature state.
- `client/src/pages/Home.tsx`: complete demo UI and route-aware views.
- `client/src/index.css`: visual system and responsive layout.
- `drizzle/schema.ts`: users plus traceability entities.
- `server/routers.ts`: health, marketplace and enquiry-ready API surface.
- `client/public/`: PWA manifest, service worker and routes manifest.
- `README.md`: setup, demo credentials, limitations and deployment notes.

## Scope decisions
The demo uses localStorage for immediate pitch reliability and clearly labels it as demo mode. The database schema/migrations and server hooks are included for the next integration step. File inputs are queued locally as metadata/previews, not falsely presented as cloud storage uploads. The AI assistant and exchange-rate cards are deterministic demo utilities when credentials are unavailable.
