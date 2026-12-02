import { useEffect, useMemo, useState } from "react";
import { Check, Database, Package, Plus, RefreshCw, ShoppingCart, Users } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { listOfflineQueue, replayOfflineQueue, type OfflineQueueItem } from "@/lib/offlineQueue";

function Field({ label, value, onChange, type = "text" }: { label: string; value: string; onChange: (value: string) => void; type?: string }) {
  return <label className="form-grid-label"><span>{label}</span><input type={type} value={value} onChange={e => onChange(e.target.value)} /></label>;
}

export default function LiveWorkspace() {
  const me = trpc.auth.me.useQuery();
  const organisations = trpc.organisations.mine.useQuery(undefined, { enabled: Boolean(me.data) });
  const organisation = organisations.data?.[0]?.organisation;
  const organisationId = organisation?.id;
  const collectors = trpc.collectors.list.useQuery({ organisationId: organisationId! }, { enabled: Boolean(organisationId) });
  const collections = trpc.collectionRecords.list.useQuery({ organisationId: organisationId! }, { enabled: Boolean(organisationId) });
  const warehouse = trpc.warehouse.list.useQuery({ organisationId: organisationId! }, { enabled: Boolean(organisationId) });
  const products = trpc.products.list.useQuery({ organisationId: organisationId! }, { enabled: Boolean(organisationId) });
  const enquiries = trpc.enquiries.supplierList.useQuery({ organisationId: organisationId! }, { enabled: Boolean(organisationId) });
  const reviews = trpc.reviews.history.useQuery({ organisationId: organisationId! }, { enabled: Boolean(organisationId) });
  const createCollector = trpc.collectors.create.useMutation({ onSuccess: () => { collectors.refetch(); toast.success("Collector registered on the server."); } });
  const createCollection = trpc.collectionRecords.create.useMutation({ onSuccess: () => { collections.refetch(); toast.success("Collection record persisted."); } });
  const createWarehouse = trpc.warehouse.create.useMutation({ onSuccess: () => { warehouse.refetch(); toast.success("Warehouse batch created."); } });
  const createProduct = trpc.products.create.useMutation({ onSuccess: () => { products.refetch(); toast.success("Product created."); } });
  const stockIn = trpc.inventory.stockIn.useMutation({ onSuccess: () => toast.success("Stock-in persisted to the ledger.") });
  const sync = trpc.sync.enqueue.useMutation({ onSuccess: () => toast.success("Sync record acknowledged by server.") });
  const replayCollection = trpc.sync.replayCollection.useMutation();
  const [offlineItems, setOfflineItems] = useState<OfflineQueueItem[]>([]);
  const [collector, setCollector] = useState({ code: "COL-001", name: "", community: "" });
  const [collection, setCollection] = useState({ collectorId: "", quantity: "", date: new Date().toISOString().slice(0, 10) });
  const [batch, setBatch] = useState({ reference: "WB-2026-001", name: "Northern shea kernels", materialType: "Shea kernels" });
  const [product, setProduct] = useState({ sku: "SKU-001", name: "Unrefined Shea Butter", price: "42" });
  const [selectedProduct, setSelectedProduct] = useState("");
  const [stockQuantity, setStockQuantity] = useState("100");
  const pending = offlineItems.filter(item => item.status === "pending" || item.status === "failed").length;
  const metrics = useMemo(() => ({ collectors: collectors.data?.length ?? 0, collections: collections.data?.length ?? 0, batches: warehouse.data?.filter(b => b.status === "available").length ?? 0, products: products.data?.length ?? 0 }), [collectors.data, collections.data, warehouse.data, products.data]);

  if (!me.data) return <div className="page-wrap"><div className="notice"><Database size={18} /><div><strong>Authenticated organisation workspace</strong><span>Sign in to load live records. The public marketplace and demo remain available without a session.</span></div></div></div>;
  if (!organisationId) return <div className="page-wrap"><div className="page-heading"><div><div className="eyebrow">Organisation setup</div><h1>Create your operating workspace</h1><p>No organisation membership is attached to this session yet.</p></div></div><OrganisationSetup onCreated={() => organisations.refetch()} /></div>;

  const refreshQueue = async () => setOfflineItems(await listOfflineQueue().catch(() => []));
  const replay = async () => {
    if (!organisationId) return;
    const results = await replayOfflineQueue(async item => {
      if (item.recordType !== "batch" && item.recordType !== "collection") return "conflict";
      const payload = item.payload as { collectorId?: number; quantity?: number; collectionDate?: string; unit?: string; qualityNote?: string };
      if (!payload.collectorId || !payload.quantity) return "conflict";
      await replayCollection.mutateAsync({ organisationId, localRecordId: item.clientId, payloadHash: item.clientId, collectorId: payload.collectorId, quantity: payload.quantity, collectionDate: new Date(payload.collectionDate || Date.now()), unit: payload.unit || "kg", qualityNote: payload.qualityNote });
      return "synced";
    });
    await refreshQueue();
    if (results.some(result => result.status === "synced")) { await collections.refetch(); toast.success("Offline records confirmed by the server."); }
  };
  useEffect(() => { void refreshQueue(); const onOnline = () => void replay(); window.addEventListener("online", onOnline); return () => window.removeEventListener("online", onOnline); }, [organisationId]);
  const refresh = () => { void Promise.all([collectors.refetch(), collections.refetch(), warehouse.refetch(), products.refetch(), enquiries.refetch(), reviews.refetch(), refreshQueue()]); };
  return <div className="page-wrap">
    <div className="page-heading"><div><div className="eyebrow">Live organisation workspace</div><h1>{organisation.name}</h1><p>Server-backed operational records. Demo marketplace records are kept separate.</p></div><button className="button button-outline" onClick={refresh}><RefreshCw size={15} /> Refresh live data</button></div>
    <div className="notice"><div className="notice-icon"><Check size={16} /></div><div><strong>Organisation isolation is active</strong><span>Every panel below reads and writes through authenticated organisation-scoped tRPC procedures.</span></div><span className="pill"><span className="pill-dot" /> Online</span></div>
    <div className="metric-grid"><Metric icon={<Users size={16} />} label="Collectors" value={metrics.collectors} /><Metric icon={<Database size={16} />} label="Collection records" value={metrics.collections} /><Metric icon={<Package size={16} />} label="Available batches" value={metrics.batches} /><Metric icon={<ShoppingCart size={16} />} label="Products" value={metrics.products} /></div>
    <div className="live-grid">
      <section className="panel"><div className="panel-head"><div><div className="eyebrow">Sourcing</div><h2>Register collector</h2></div><Users size={18} /></div><div className="live-form"><Field label="Collector code" value={collector.code} onChange={v => setCollector({ ...collector, code: v })} /><Field label="Full name" value={collector.name} onChange={v => setCollector({ ...collector, name: v })} /><Field label="Community" value={collector.community} onChange={v => setCollector({ ...collector, community: v })} /><button className="button button-primary" disabled={!collector.name || createCollector.isPending} onClick={() => createCollector.mutate({ organisationId, collectorCode: collector.code, fullName: collector.name, community: collector.community })}><Plus size={15} /> Register collector</button></div><LiveList empty="No collectors registered yet." items={collectors.data?.map(c => `${c.collectorCode} · ${c.fullName} · ${c.community || "Community not recorded"}`) ?? []} /></section>
      <section className="panel"><div className="panel-head"><div><div className="eyebrow">Field records</div><h2>Record collection</h2></div><Database size={18} /></div><div className="live-form"><label className="form-grid-label"><span>Collector</span><select value={collection.collectorId} onChange={e => setCollection({ ...collection, collectorId: e.target.value })}><option value="">Select collector</option>{collectors.data?.map(c => <option key={c.id} value={c.id}>{c.collectorCode} · {c.fullName}</option>)}</select></label><Field label="Quantity (kg)" type="number" value={collection.quantity} onChange={v => setCollection({ ...collection, quantity: v })} /><Field label="Collection date" type="date" value={collection.date} onChange={v => setCollection({ ...collection, date: v })} /><button className="button button-primary" disabled={!collection.collectorId || !collection.quantity || createCollection.isPending} onClick={() => createCollection.mutate({ organisationId, collectorId: Number(collection.collectorId), quantity: Number(collection.quantity), collectionDate: new Date(collection.date) })}><Plus size={15} /> Save collection</button></div><div className="live-list"><strong>Recent records</strong><LiveList empty="No collection records yet." items={collections.data?.slice(-5).reverse().map(r => `${r.quantity} ${r.unit} · ${new Date(r.collectionDate).toLocaleDateString()}`) ?? []} /></div></section>
      <section className="panel"><div className="panel-head"><div><div className="eyebrow">Warehouse</div><h2>Create aggregate batch</h2></div><Package size={18} /></div><div className="live-form"><Field label="Batch reference" value={batch.reference} onChange={v => setBatch({ ...batch, reference: v })} /><Field label="Batch name" value={batch.name} onChange={v => setBatch({ ...batch, name: v })} /><Field label="Material type" value={batch.materialType} onChange={v => setBatch({ ...batch, materialType: v })} /><button className="button button-primary" disabled={createWarehouse.isPending} onClick={() => createWarehouse.mutate({ organisationId, batchReference: batch.reference, name: batch.name, materialType: batch.materialType })}><Plus size={15} /> Create batch</button></div><LiveList empty="No warehouse batches yet." items={warehouse.data?.map(b => `${b.batchReference} · ${b.quantity} ${b.unit} · ${b.status}`) ?? []} /></section>
      <section className="panel"><div className="panel-head"><div><div className="eyebrow">Inventory</div><h2>Product and stock-in</h2></div><ShoppingCart size={18} /></div><div className="live-form"><Field label="SKU" value={product.sku} onChange={v => setProduct({ ...product, sku: v })} /><Field label="Product name" value={product.name} onChange={v => setProduct({ ...product, name: v })} /><Field label="Selling price (GHS)" type="number" value={product.price} onChange={v => setProduct({ ...product, price: v })} /><button className="button button-outline" disabled={createProduct.isPending} onClick={() => createProduct.mutate({ organisationId, sku: product.sku, name: product.name, sellingPrice: Number(product.price) })}>Create product</button><label className="form-grid-label"><span>Stock-in product</span><select value={selectedProduct} onChange={e => setSelectedProduct(e.target.value)}><option value="">Select product</option>{products.data?.map(p => <option key={p.id} value={p.id}>{p.sku} · {p.name}</option>)}</select></label><Field label="Quantity" type="number" value={stockQuantity} onChange={setStockQuantity} /><button className="button button-primary" disabled={!selectedProduct || stockIn.isPending} onClick={() => stockIn.mutate({ organisationId, productId: Number(selectedProduct), quantity: Number(stockQuantity) })}>Post stock-in</button></div><LiveList empty="No products yet." items={products.data?.map(p => `${p.sku} · ${p.name} · ${p.currency} ${p.sellingPrice}`) ?? []} /></section>
    </div>
    <section className="panel live-secondary"><div className="panel-head"><div><div className="eyebrow">Workflow health</div><h2>Live records and review queues</h2></div><div className="conversation-actions"><button className="button button-outline" onClick={() => void replay()} disabled={replayCollection.isPending}><RefreshCw size={14} /> Sync now</button><button className="button button-outline" onClick={() => sync.mutate({ organisationId, localRecordId: `manual-${Date.now()}`, recordType: "manual-check", payloadHash: "manual" })}><RefreshCw size={14} /> Acknowledge server</button></div></div><div className="live-columns"><div><strong>Buyer enquiries</strong><LiveList empty="No enquiries for this organisation." items={enquiries.data?.map(row => `${row.enquiry.buyerName} · ${row.enquiry.status}`) ?? []} /></div><div><strong>Review history</strong><LiveList empty="No reviews yet." items={reviews.data?.map(r => `${r.outcome} · reviewer #${r.reviewerId}`) ?? []} /></div><div><strong>Processing</strong><p className="muted-copy">Processing event creation is available through the transactional API and is ready for the processing screen integration.</p><span className="pill pill-gold">{pending} pending offline records</span></div></div></section>
  </div>;
}

function OrganisationSetup({ onCreated }: { onCreated: () => void }) { const create = trpc.organisations.create.useMutation({ onSuccess: onCreated }); const [name, setName] = useState(""); const [slug, setSlug] = useState(""); return <section className="panel live-form"><Field label="Organisation name" value={name} onChange={setName} /><Field label="Slug" value={slug} onChange={setSlug} /><button className="button button-primary" disabled={!name || !slug || create.isPending} onClick={() => create.mutate({ name, slug })}>Create organisation</button></section>; }
function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) { return <div className="metric-card"><div className="metric-icon green">{icon}</div><small>{label}</small><strong>{value}</strong><span className="metric-trend">Live database count</span></div>; }
function LiveList({ items, empty }: { items: string[]; empty: string }) { return <div className="live-list">{items.length ? items.map((item, i) => <div className="live-list-row" key={`${item}-${i}`}>{item}</div>) : <span className="muted-copy">{empty}</span>}</div>; }
