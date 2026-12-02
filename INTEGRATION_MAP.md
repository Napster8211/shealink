# SheaLink Frontend Integration Map

## Live server-backed workspace

`client/src/pages/LiveWorkspace.tsx` is now available at `/app/operations` from the existing supplier navigation. It uses the existing tRPC provider and consumes `organisations.mine`, `collectors.list/create`, `collectionRecords.list/create`, `warehouse.list/create`, `products.list/create`, `inventory.stockIn`, `enquiries.supplierList`, `reviews.history`, `sync.enqueue`, and `sync.replayCollection`.

The page provides live organisation setup, collector registration, collection recording, warehouse batch creation, product creation, stock-in, enquiry/review queue visibility, live counts, loading/disabled mutation states, empty states, success notifications, and manual/automatic offline replay.

## Preserved demo screens

The existing marketplace, seeded passport, visual dashboard, new-batch wizard, reviewer showcase, assistant showcase, and profile demo remain available. They are intentionally preserved for the unconfigured pitch path and continue to use seeded/local browser state where no authenticated organisation is available.

Large media is no longer stored as a localStorage data URL. Product/evidence files are placed in IndexedDB blob storage and the authenticated upload endpoint is responsible for server persistence confirmation.

## Remaining integration gaps

The visual demo dashboard and marketplace are not yet replaced wholesale with live database queries. The live workspace currently focuses on operational integration without redesigning the existing screens. Processing-event creation, detailed product-lot genealogy timeline, full POS cart/receipt, evidence retry/replacement controls, and reviewer action forms still need their own screen-level forms even though the transactional procedures and protected API boundaries exist.

A genuine browser acceptance run requires a configured authenticated session, test MySQL database, private storage credentials, and a browser environment capable of offline/reconnect testing.
