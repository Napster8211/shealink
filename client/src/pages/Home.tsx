import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import LiveWorkspace from "./LiveWorkspace";
import { startLogin } from "../const";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";
import { enqueueOfflineRecord, queueOfflineMedia } from "@/lib/offlineQueue";
import {
  ArrowRight, BadgeCheck, BarChart3, Bell, Bookmark, Check, ChevronDown, CircleHelp, Cloud,
  CloudOff, Copy, Database, FileCheck2, Filter, Globe2, Languages, Leaf, Lock, LogIn, Menu,
  MessageSquare, Package, Plus, QrCode, Search, Send, ShieldCheck,
  Sparkles, Sprout, Store, Upload, Users, Wifi, X
} from "lucide-react";
import {
  DEMO_BATCHES,
  DEMO_ENQUIRIES,
  DEMO_PRIVATE_DOCS,
  TRANSLATIONS,
  TRANSLATOR_LANGUAGE_LABELS,
  createBatchRecord,
  createEnquiryRecord,
  filterMarketplaceBatches,
  formatIndicativePrice,
  isSupplierVerified,
  syncPendingBatches,
  translateDemoMessage,
  type Batch,
  type BatchStatus,
  type CurrencyCode,
  type Enquiry,
  type EvidenceMediaItem,
  type EvidenceStage,
  type Language,
  type PrivateDocument,
  type Role,
  type TranslatorLanguage,
} from "@shared/shealink";

function StatusPill({
  children,
  tone = "green",
}: {
  children: React.ReactNode;
  tone?: "green" | "gold" | "slate" | "red";
}) {
  return (
    <span className={`pill pill-${tone}`}>
      <span className="pill-dot" />
      {children}
    </span>
  );
}

function VerifiedSupplierTick({ verified }: { verified: boolean }) {
  if (!verified) return null;
  return (
    <span
      className="verified-tick"
      title="Supplier ID on file (Ghana Card / Co-op Reg) — private documents remain hidden"
      aria-label="ID Verified Supplier"
    >
      <BadgeCheck size={15} />
    </span>
  );
}

function LanguageSwitch({
  lang,
  setLang,
}: {
  lang: Language;
  setLang: (l: Language) => void;
}) {
  return (
    <div className="lang-switch" role="group" aria-label="Language switcher">
      <button
        type="button"
        className={lang === "en" ? "active" : ""}
        onClick={() => setLang("en")}
      >
        EN
      </button>
      <button
        type="button"
        className={lang === "dag" ? "active" : ""}
        onClick={() => setLang("dag")}
      >
        DAG
      </button>
      <button
        type="button"
        className={lang === "fr" ? "active" : ""}
        onClick={() => setLang("fr")}
      >
        FR
      </button>
    </div>
  );
}

function AppShell({
  role,
  setRole,
  lang,
  setLang,
  page,
  newEnquiriesCount,
  savedCount,
  children,
}: {
  role: Role;
  setRole: (r: Role) => void;
  lang: Language;
  setLang: (l: Language) => void;
  page: string;
  newEnquiriesCount: number;
  savedCount: number;
  children: React.ReactNode;
}) {
  const [, navigate] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = TRANSLATIONS[lang];

  const supplierNavItems = [
    [t.navDashboard, "dashboard", BarChart3],
    [t.navBatches, "batches", Package],
    [t.navMarketplace, "marketplace", Store],
    [t.navEnquiries, "enquiries", MessageSquare],
    [t.navOffline, "offline", CloudOff],
    [t.navAssistant, "assistant", Sparkles],
    ["Live operations", "operations", Database],
    ["Verification", "reviewer", ShieldCheck],
  ] as const;

  const buyerNavItems = [
    ["Buyer overview", "dashboard", BarChart3],
    [t.navMarketplace, "marketplace", Store],
    ["Saved batches", "saved", Bookmark],
    ["My enquiries", "enquiries", MessageSquare],
    [t.navAssistant, "assistant", Sparkles],
  ] as const;

  const navItems = role === "buyer" ? buyerNavItems : supplierNavItems;

  const switchRole = (nextRole: Role) => {
    setRole(nextRole);
    setMobileOpen(false);
    if (nextRole === "buyer" && ["batches", "offline", "reviewer", "new-batch"].includes(page)) {
      navigate("/app/marketplace");
    } else if (nextRole === "supplier" && page === "saved") {
      navigate("/app/dashboard");
    }
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand" onClick={() => navigate("/")}>
          <span className="brand-mark">
            <Leaf size={19} />
          </span>
          <span>
            Shea<span>Link</span>
          </span>
        </div>
        <div className="role-switch">
          <button
            className={role === "supplier" ? "active" : ""}
            onClick={() => switchRole("supplier")}
          >
            Supplier
          </button>
          <button
            className={role === "buyer" ? "active" : ""}
            onClick={() => switchRole("buyer")}
          >
            Buyer
          </button>
        </div>
        <div className="eyebrow side-label">
          {role === "buyer" ? "Buyer workspace" : "Supplier workspace"}
        </div>
        <nav>
          {navItems.map(([label, path, Icon]) => (
            <button
              key={path}
              className={page === path ? "nav-active" : ""}
              onClick={() => {
                navigate(`/app/${path}`);
                setMobileOpen(false);
              }}
            >
              <Icon size={17} />
              <span>{label}</span>
              {path === "enquiries" && newEnquiriesCount > 0 && (
                <b className="nav-count">{newEnquiriesCount}</b>
              )}
              {path === "saved" && savedCount > 0 && <b className="nav-count">{savedCount}</b>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sync-mini">
            <Wifi size={16} />
            <div>
              <strong>Online</strong>
              <small>Last synced just now</small>
            </div>
          </div>
          <button
            className="profile-mini"
            onClick={() => navigate(role === "buyer" ? "/app/saved" : "/app/profile")}
          >
            <span className="avatar">{role === "buyer" ? "JM" : "AA"}</span>
            <span>
              <strong className="inline-verified">
                {role === "buyer" ? "Jasmine Mills" : "Akosua Asante"}
                {role === "supplier" && <VerifiedSupplierTick verified />}
              </strong>
              <small>{role === "buyer" ? "Northstar Naturals" : "Zali Shea Co-op"}</small>
            </span>
            <ChevronDown size={15} />
          </button>
        </div>
      </aside>
      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileOpen(!mobileOpen)}>
            <Menu size={20} />
          </button>
          <div className="crumb">
            SheaLink <span>/</span> {page === "dashboard" ? "Overview" : page.replace("-", " ")}
          </div>
          <div className="top-actions">
            <LanguageSwitch lang={lang} setLang={setLang} />
            <button className="icon-button" onClick={() => navigate("/app/enquiries")}>
              <Bell size={18} />
              {newEnquiriesCount > 0 && <i />}
            </button>
            <button className="help-button" onClick={() => navigate("/app/assistant")}>
              <CircleHelp size={17} /> Help
            </button>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}

function Landing({
  lang,
  setLang,
  onEnter,
}: {
  lang: Language;
  setLang: (l: Language) => void;
  onEnter: (role: Role) => void;
}) {
  const t = TRANSLATIONS[lang];
  return (
    <div className="landing">
      <nav className="landing-nav">
        <div className="brand">
          <span className="brand-mark">
            <Leaf size={19} />
          </span>
          <span>
            Shea<span>Link</span>
          </span>
        </div>
        <div className="landing-links">
          <a href="#how">How it works</a>
          <a href="#buyers">For buyers</a>
          <a href="#products">Products</a>
          <a href="#plans">Plans</a>
          <a href="#trust">Trust framework</a>
        </div>
        <div className="landing-nav-actions">
          <LanguageSwitch lang={lang} setLang={setLang} />
          <button className="text-button" onClick={() => startLogin()}>
            Sign in
          </button>
          <button className="button button-dark" onClick={() => onEnter("supplier")}>
            <LogIn size={16} /> Create account
          </button>
        </div>
      </nav>
      <section className="hero">
        <div className="hero-copy">
          <div className="kicker">
            <span className="kicker-line" /> {t.heroKicker}
          </div>
          <h1>
            {t.heroTitleTop}
            <br />
            <em>{t.heroTitleEm}</em>
          </h1>
          <p>{t.heroSubtitle}</p>
          <div className="hero-actions">
            <button className="button button-primary" onClick={() => onEnter("supplier")}>
              {t.exploreSupplier} <ArrowRight size={17} />
            </button>
            <button className="text-button" onClick={() => onEnter("buyer")}>
              {t.browseMarketplace} <span>→</span>
            </button>
          </div>
          <div className="hero-note">
            <div className="avatar-stack">
              <span>ZA</span>
              <span>KP</span>
              <span>+12</span>
            </div>
            <span>Built for the people behind the product</span>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-image" />
          <div className="hero-stamp">
            <Sprout size={20} />
            <span>
              Traceable
              <br />
              <b>by design</b>
            </span>
          </div>
          <div className="hero-card">
            <div className="mini-label">Featured batch</div>
            <strong>Northern Gold Shea Butter</strong>
            <span>Zali Shea Women’s Co-op · Savelugu</span>
            <div className="hero-card-bottom">
              <StatusPill>Evidence attached</StatusPill>
              <span>SL-2026-041</span>
            </div>
          </div>
        </div>
      </section>
      <section className="proof-strip" id="buyers">
        <div>
          <strong>3-stage</strong>
          <span>evidence trail</span>
        </div>
        <div>
          <strong>EN / DAG</strong>
          <span>local language support</span>
        </div>
        <div>
          <strong>Offline-first</strong>
          <span>for every community</span>
        </div>
        <div>
          <strong>GHS → FX</strong>
          <span>buyer currency clarity</span>
        </div>
      </section>
      <section className="landing-section" id="how">
        <div className="section-intro">
          <div className="eyebrow">A clearer path to market</div>
          <h2>
            Make the work
            <br />
            <em>visible.</em>
          </h2>
          <p>
            Paper records, phone galleries and WhatsApp threads become one reliable story that
            buyers can explore before they enquire.
          </p>
        </div>
        <div className="steps">
          <div className="step">
            <span>01</span>
            <div>
              <h3>Record the batch</h3>
              <p>Capture origin, dates, method, quality notes and availability in a simple mobile workflow.</p>
            </div>
          </div>
          <div className="step">
            <span>02</span>
            <div>
              <h3>Show the journey</h3>
              <p>
                Add optional photos or video across three clear stages — processing, finished
                product and packaging.
              </p>
            </div>
          </div>
          <div className="step">
            <span>03</span>
            <div>
              <h3>Open the passport</h3>
              <p>Publish a QR-linked product passport buyers can scan, understand and act on.</p>
            </div>
          </div>
        </div>
      </section>
      <section className="landing-section product-showcase" id="products">
        <div className="section-intro">
          <div className="eyebrow">Buyer-ready catalogue</div>
          <h2>Products with a <em>story.</em></h2>
          <p>Browse shea kernels, butter and finished goods with a passport reference, evidence trail and direct enquiry path.</p>
        </div>
        <div className="landing-products">
          {DEMO_BATCHES.slice(0, 3).map(batch => <article className="landing-product-card" key={batch.id}>
            <img src={batch.image} alt={batch.name} />
            <div><span className="eyebrow">{batch.type} · {batch.region}</span><h3>{batch.name}</h3><p>{batch.supplier} · {batch.quantity.toLocaleString()} {batch.unit} available</p><button className="text-button" onClick={() => onEnter("buyer")}>Open marketplace <ArrowRight size={14} /></button></div>
          </article>)}
        </div>
      </section>
      <section className="pricing-section" id="plans">
        <div className="eyebrow">Simple business model</div>
        <h2>One plan for every shea organization.</h2>
        <p>Start with one flat subscription. Collectors, warehouse, processing, product passports, inventory and POS live in one organization workspace.</p>
        <div className="pricing-card"><div><span className="eyebrow">SheaLink Organization</span><strong>GHS 250 <small>/ month</small></strong><span>Single flat prototype plan · Paystack test mode</span></div><button className="button button-primary" onClick={() => window.location.href = "/signup"}>Choose plan <ArrowRight size={16} /></button></div>
      </section>
      <section className="trust-callout" id="trust">
        <div className="trust-icon">
          <ShieldCheck size={26} />
        </div>
        <div>
          <div className="eyebrow">Trust, without overclaiming</div>
          <h2>Evidence is not the same as certification.</h2>
          <p>
            SheaLink keeps Self-reported, Evidence attached, Reviewed and Externally verified
            statuses distinct. A complete record creates clarity — it does not automatically
            establish purity, lab quality or certification.
          </p>
        </div>
        <button className="button button-outline" onClick={() => onEnter("buyer")}>
          See the framework <ArrowRight size={16} />
        </button>
      </section>
      <footer>
        <div className="brand">
          <span className="brand-mark">
            <Leaf size={17} />
          </span>
          <span>
            Shea<span>Link</span>
          </span>
        </div>
        <span>Trust. Traceability. Market access.</span>
        <span>NAPSTERTEC GROUP · Northern Ghana</span>
      </footer>
    </div>
  );
}

function SignupPage() {
  const [, navigate] = useLocation();
  const [form, setForm] = useState({ name: "", email: "", phone: "", organization: "", region: "Northern Ghana" });
  const [state, setState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [message, setMessage] = useState("");
  const update = (key: keyof typeof form, value: string) => setForm(prev => ({ ...prev, [key]: value }));
  useEffect(() => {
    const reference = new URLSearchParams(window.location.search).get("reference");
    if (!reference) return;
    setState("loading");
    fetch(`/api/paystack/verify/${encodeURIComponent(reference)}`)
      .then(async response => {
        const result = await response.json() as { status?: boolean; message?: string; data?: { status?: string } };
        if (!response.ok || !result.status || result.data?.status !== "success") throw new Error(result.message || "Paystack payment was not successful.");
        setState("ready");
        setMessage(`Payment verified successfully for reference ${reference}. Your organization onboarding can continue.`);
      })
      .catch(error => {
        setState("error");
        setMessage(error instanceof Error ? error.message : "Unable to verify the Paystack payment.");
      });
  }, []);
  const beginPayment = async () => {
    setState("loading"); setMessage("");
    try {
      const response = await fetch("/api/paystack/initialize", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, plan: "organization-flat", amountGhs: 250 }) });
      const result = await response.json() as { checkoutUrl?: string; demo?: boolean; message?: string };
      if (!response.ok) throw new Error(result.message || "Unable to initialize payment");
      if (result.checkoutUrl) window.location.href = result.checkoutUrl;
      else { setState("ready"); setMessage(result.message || "Paystack test checkout is ready."); }
    } catch (error) { setState("error"); setMessage(error instanceof Error ? error.message : "Payment initialization failed"); }
  };
  return <div className="auth-page"><div className="auth-card"><button className="back-button" onClick={() => navigate("/")}>← Back to SheaLink</button><div className="eyebrow">Organization onboarding</div><h1>Start your SheaLink workspace.</h1><p>Register your organization, choose the single flat plan and continue to Paystack test checkout.</p><div className="plan-summary"><strong>SheaLink Organization · GHS 250/month</strong><span>Collectors · traceability · passports · inventory · POS</span></div><div className="auth-form"><label><span>Your full name</span><input value={form.name} onChange={e => update("name", e.target.value)} placeholder="Asana Alhassan" /></label><label><span>Work email</span><input type="email" value={form.email} onChange={e => update("email", e.target.value)} placeholder="you@company.com" /></label><label><span>Phone number</span><input value={form.phone} onChange={e => update("phone", e.target.value)} placeholder="+233 ..." /></label><label><span>Organization name</span><input value={form.organization} onChange={e => update("organization", e.target.value)} placeholder="Northern Shea Processors" /></label><label><span>Region</span><input value={form.region} onChange={e => update("region", e.target.value)} /></label><button className="button button-primary" disabled={!form.name || !form.email || !form.organization || state === "loading"} onClick={beginPayment}>{state === "loading" ? "Opening Paystack…" : "Continue to Paystack test payment"} <ArrowRight size={16} /></button></div>{message && <div className={`notice ${state === "error" ? "notice-error" : ""}`}><div><strong>{state === "ready" ? "Test mode ready" : "Payment status"}</strong><span>{message}</span></div></div>}<p className="auth-foot">Already have an account? <button className="text-button" onClick={() => startLogin()}>Sign in securely</button></p></div></div>;
}

function Dashboard({
  role,
  lang,
  batches,
  savedCount,
  enquiriesCount,
  newEnquiriesCount,
  select,
  onNew,
  onBrowseMarket,
}: {
  role: Role;
  lang: Language;
  batches: Batch[];
  savedCount: number;
  enquiriesCount: number;
  newEnquiriesCount: number;
  select: (b: Batch) => void;
  onNew: () => void;
  onBrowseMarket: () => void;
}) {
  const t = TRANSLATIONS[lang];
  const publishedBatches = batches.filter(b => b.status === "Published");
  const published = publishedBatches.length;

  if (role === "buyer") {
    const reviewedCount = publishedBatches.filter(b => b.trust === "Reviewed").length;
    return (
      <div className="page-wrap">
        <div className="page-heading">
          <div>
            <div className="eyebrow">Buyer sourcing workspace</div>
            <h1>{t.buyerGreeting}</h1>
            <p>
              Compare documented shea batches, inspect origin & quality records, and message
              cooperatives directly.
            </p>
          </div>
          <button className="button button-primary" onClick={onBrowseMarket}>
            <Store size={17} /> {t.navMarketplace}
          </button>
        </div>
        <div className="notice">
          <div className="notice-icon">
            <ShieldCheck size={18} />
          </div>
          <div>
            <strong>Transparent sourcing mode</strong>
            <span>
              Public passports show supplier-submitted origin, processing, and evidence trails.
              Supplier identity documents remain private.
            </span>
          </div>
          <button onClick={() => toast("Buyer demo mode is active.")}>
            <CircleHelp size={16} />
          </button>
        </div>
        <div className="metric-grid">
          <div className="metric-card">
            <span className="metric-icon green">
              <Store size={18} />
            </span>
            <small>Available batches</small>
            <strong>{published}</strong>
            <span className="metric-trend">Published in catalogue</span>
          </div>
          <div className="metric-card">
            <span className="metric-icon gold">
              <ShieldCheck size={18} />
            </span>
            <small>Reviewed records</small>
            <strong>{reviewedCount}</strong>
            <span className="metric-trend">Distinguished from self-reported</span>
          </div>
          <div className="metric-card">
            <span className="metric-icon blue">
              <Bookmark size={18} />
            </span>
            <small>Saved batches</small>
            <strong>{savedCount}</strong>
            <span className="metric-trend">Shortlisted to compare</span>
          </div>
          <div className="metric-card">
            <span className="metric-icon coral">
              <MessageSquare size={18} />
            </span>
            <small>My enquiries</small>
            <strong>{enquiriesCount}</strong>
            <span className="metric-trend">
              {newEnquiriesCount > 0 ? `${newEnquiriesCount} awaiting reply` : "Supplier replied"}
            </span>
          </div>
        </div>
        <div className="content-grid">
          <section className="panel panel-wide">
            <div className="panel-head">
              <div>
                <div className="eyebrow">Verified & documented supply</div>
                <h2>Published batches ready to inspect</h2>
              </div>
              <Link href="/app/marketplace" className="text-button">
                Open marketplace <ArrowRight size={15} />
              </Link>
            </div>
            <div className="batch-list">
              {publishedBatches.map(batch => (
                <BatchRow batch={batch} key={batch.id} onClick={() => select(batch)} />
              ))}
            </div>
          </section>
          <section className="panel activity-panel">
            <div className="panel-head">
              <div>
                <div className="eyebrow">Buyer trail</div>
                <h2>Sourcing activity</h2>
              </div>
            </div>
            <div className="activity">
              <span className="activity-dot gold" />
              <div>
                <strong>Passport inspected</strong>
                <p>SL-2026-041 · 3-stage evidence available</p>
                <small>18 min ago</small>
              </div>
            </div>
            <div className="activity">
              <span className="activity-dot green" />
              <div>
                <strong>Enquiry sent</strong>
                <p>200 kg quote request to Zali Shea Co-op</p>
                <small>Today</small>
              </div>
            </div>
            <div className="activity">
              <span className="activity-dot blue" />
              <div>
                <strong>Currency view</strong>
                <p>Indicative FX enabled for GHS / USD / EUR / GBP</p>
                <small>Demo utility</small>
              </div>
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrap">
      <div className="page-heading">
        <div>
          <div className="eyebrow">Tuesday, 1 December 2026</div>
          <h1>{role === "supplier" ? t.supplierGreeting : t.buyerGreeting}</h1>
          <p>
            {role === "supplier"
              ? "Your traceability workspace is ready for today’s work."
              : "Browse documented shea products from demonstration suppliers."}
          </p>
        </div>
        <button className="button button-primary" onClick={onNew}>
          <Plus size={17} /> {t.createBatch}
        </button>
      </div>
      <div className="notice">
        <div className="notice-icon">
          <Cloud size={18} />
        </div>
        <div>
          <strong>Demo mode is active</strong>
          <span>
            Records are stored locally in this browser. Cloud sync, FX rates and external messaging
            are demo utilities.
          </span>
        </div>
        <button onClick={() => toast("Demo mode details are included in the technical report.")}>
          <CircleHelp size={16} />
        </button>
      </div>
      <div className="metric-grid">
        <div className="metric-card">
          <span className="metric-icon green">
            <Package size={18} />
          </span>
          <small>Total batches</small>
          <strong>{batches.length}</strong>
          <span className="metric-trend">↑ 1 this month</span>
        </div>
        <div className="metric-card">
          <span className="metric-icon gold">
            <FileCheck2 size={18} />
          </span>
          <small>Published</small>
          <strong>{published}</strong>
          <span className="metric-trend">Ready for buyers</span>
        </div>
        <div className="metric-card">
          <span className="metric-icon blue">
            <CloudOff size={18} />
          </span>
          <small>Pending sync</small>
          <strong>{batches.filter(b => b.status === "Pending Sync").length}</strong>
          <span className="metric-trend">Offline queue</span>
        </div>
        <div className="metric-card">
          <span className="metric-icon coral">
            <MessageSquare size={18} />
          </span>
          <small>Buyer enquiries</small>
          <strong>{enquiriesCount}</strong>
          <span className="metric-trend">
            {newEnquiriesCount > 0 ? `${newEnquiriesCount} needs reply` : "All replied"}
          </span>
        </div>
      </div>
      <div className="content-grid">
        <section className="panel panel-wide">
          <div className="panel-head">
            <div>
              <div className="eyebrow">Your catalogue</div>
              <h2>Recent batches</h2>
            </div>
            <Link href="/app/batches" className="text-button">
              View all <ArrowRight size={15} />
            </Link>
          </div>
          <div className="batch-list">
            {batches.slice(0, 3).map(batch => (
              <BatchRow batch={batch} key={batch.id} onClick={() => select(batch)} />
            ))}
          </div>
        </section>
        <section className="panel activity-panel">
          <div className="panel-head">
            <div>
              <div className="eyebrow">Live trail</div>
              <h2>Recent activity</h2>
            </div>
          </div>
          <div className="activity">
            <span className="activity-dot gold" />
            <div>
              <strong>Passport viewed</strong>
              <p>A buyer opened SL-2026-041</p>
              <small>18 min ago</small>
            </div>
          </div>
          <div className="activity">
            <span className="activity-dot green" />
            <div>
              <strong>Evidence added</strong>
              <p>Packaging photos attached</p>
              <small>Yesterday, 16:42</small>
            </div>
          </div>
          <div className="activity">
            <span className="activity-dot blue" />
            <div>
              <strong>Batch saved offline</strong>
              <p>SL-2026-044 is ready to sync</p>
              <small>Yesterday, 09:10</small>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function BatchRow({
  batch,
  privateDocsCount = 2,
  onClick,
}: {
  batch: Batch;
  privateDocsCount?: number;
  onClick?: () => void;
}) {
  const verified = isSupplierVerified(batch, privateDocsCount);
  return (
    <button className="batch-row" onClick={onClick}>
      <img src={batch.image} alt="" />
      <div className="batch-row-main">
        <strong>{batch.name}</strong>
        <span className="inline-verified">
          {batch.id} · {batch.supplier}
          <VerifiedSupplierTick verified={verified} />
        </span>
      </div>
      <div className="batch-location">
        <Globe2 size={14} /> {batch.region}
      </div>
      <div className="batch-qty">
        <strong>
          {batch.quantity.toLocaleString()} {batch.unit}
        </strong>
        <span>available</span>
      </div>
      <StatusPill
        tone={
          batch.status === "Draft"
            ? "gold"
            : batch.status === "Pending Sync"
              ? "slate"
              : "green"
        }
      >
        {batch.status}
      </StatusPill>
      <ArrowRight size={16} className="row-arrow" />
    </button>
  );
}

function Batches({
  batches,
  select,
  onNew,
}: {
  batches: Batch[];
  select: (b: Batch) => void;
  onNew: () => void;
}) {
  const [filter, setFilter] = useState("All");
  const visible = filter === "All" ? batches : batches.filter(b => b.status === filter);
  return (
    <div className="page-wrap">
      <div className="page-heading">
        <div>
          <div className="eyebrow">Traceability workspace</div>
          <h1>My batches</h1>
          <p>Create once, update as the work moves, publish when ready.</p>
        </div>
        <button className="button button-primary" onClick={onNew}>
          <Plus size={17} /> Create batch
        </button>
      </div>
      <div className="filter-bar">
        <div className="filter-tabs">
          {["All", "Published", "Draft", "Pending Sync"].map(item => (
            <button
              className={filter === item ? "active" : ""}
              onClick={() => setFilter(item)}
              key={item}
            >
              {item}
            </button>
          ))}
        </div>
        <button className="filter-button" onClick={() => setFilter("All")}>
          <Filter size={15} /> Reset filter
        </button>
      </div>
      <section className="panel">
        <div className="batch-table-head">
          <span>Batch record</span>
          <span>Origin</span>
          <span>Quantity</span>
          <span>Status</span>
        </div>
        <div className="batch-list">
          {visible.map(batch => (
            <BatchRow batch={batch} key={batch.id} onClick={() => select(batch)} />
          ))}
        </div>
      </section>
    </div>
  );
}

function Marketplace({
  lang,
  currency,
  setCurrency,
  batches,
  privateDocsCount,
  savedIds,
  onToggleSave,
  select,
}: {
  lang: Language;
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  batches: Batch[];
  privateDocsCount: number;
  savedIds: string[];
  onToggleSave: (batchId: string) => void;
  select: (b: Batch) => void;
}) {
  const t = TRANSLATIONS[lang];
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("All regions");
  const [productType, setProductType] = useState("All product types");
  const visible = filterMarketplaceBatches(batches, { query, region, productType });

  return (
    <div className="page-wrap">
      <div className="page-heading">
        <div>
          <div className="eyebrow">Buyer marketplace</div>
          <h1>{t.marketTitle}</h1>
          <p>Explore demonstration batches with transparent, supplier-submitted records.</p>
        </div>
        <div className="marketplace-badge">
          <Users size={16} /> 12 suppliers in demo catalogue
        </div>
      </div>
      <div className="search-toolbar">
        <div className="search-field">
          <Search size={17} />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search product or supplier"
          />
        </div>
        <select value={region} onChange={e => setRegion(e.target.value)}>
          <option>All regions</option>
          <option>Northern</option>
          <option>Upper East</option>
        </select>
        <select value={productType} onChange={e => setProductType(e.target.value)}>
          <option>All product types</option>
          <option>Raw shea butter</option>
          <option>Unrefined butter</option>
          <option>Artisan butter</option>
        </select>
        <select
          aria-label="Display currency"
          value={currency}
          onChange={e => setCurrency(e.target.value as CurrencyCode)}
        >
          <option value="GHS">GHS (Base)</option>
          <option value="USD">USD (Indicative)</option>
          <option value="EUR">EUR (Indicative)</option>
          <option value="GBP">GBP (Indicative)</option>
        </select>
      </div>
      <div className="market-grid">
        {visible.map(batch => (
          <article className="product-card" key={batch.id}>
            <div className="product-image">
              <img src={batch.image} alt="" />
              <StatusPill>{batch.trust}</StatusPill>
              <button
                className={`save-button ${savedIds.includes(batch.id) ? "saved" : ""}`}
                aria-label={savedIds.includes(batch.id) ? `Unsave ${batch.name}` : `Save ${batch.name}`}
                onClick={() => onToggleSave(batch.id)}
              >
                <Bookmark size={16} fill={savedIds.includes(batch.id) ? "currentColor" : "none"} />
              </button>
            </div>
            <div className="product-card-body">
              <div className="eyebrow">
                {batch.type} · {batch.region}
              </div>
              <h3>{batch.name}</h3>
              <p className="inline-verified">
                {batch.supplier}
                <VerifiedSupplierTick verified={isSupplierVerified(batch, privateDocsCount)} />
                <span>· {batch.community}</span>
              </p>
              <div className="product-meta">
                <span>
                  <strong>
                    {batch.quantity.toLocaleString()} {batch.unit}
                  </strong>
                  <small>available</small>
                </span>
                <span>
                  <strong>{formatIndicativePrice(batch.price, currency)}</strong>
                  <small>
                    per kg · {currency === "GHS" ? "indicative" : `≈ GHS ${batch.price} demo FX`}
                  </small>
                </span>
              </div>
              <div className="card-footer">
                <span className="evidence-count">
                  <FileCheck2 size={15} />{" "}
                  {Object.values(batch.evidence).reduce((a, b) => a + b, 0)} evidence items
                </span>
                <button className="text-button" onClick={() => select(batch)}>
                  View passport <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function Passport({
  lang,
  currency,
  setCurrency,
  batch,
  privateDocsCount,
  back,
  onEnquire,
}: {
  lang: Language;
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  batch: Batch;
  privateDocsCount: number;
  back: () => void;
  onEnquire: (batch: Batch) => void;
}) {
  const t = TRANSLATIONS[lang];
  const [lightboxMedia, setLightboxMedia] = useState<EvidenceMediaItem | null>(null);
  const passportUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/app/passport/${batch.id}`
      : `https://shealink.demo/passport/${batch.id}`;
  const qr = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(passportUrl)}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(passportUrl);
      toast("Passport link copied to clipboard.");
    } catch {
      toast(`Passport URL: ${passportUrl}`);
    }
  };

  return (
    <div className="page-wrap passport-wrap">
      <button className="back-button" onClick={back}>
        ← Back to catalogue
      </button>
      <div className="passport-layout">
        <div className="passport-main">
          <div className="passport-top">
            <div>
              <div className="eyebrow">{t.passportTitle}</div>
              <h1>{batch.name}</h1>
              <p className="inline-verified">
                {batch.supplier}
                <VerifiedSupplierTick verified={isSupplierVerified(batch, privateDocsCount)} />
                <span>
                  · {batch.community}, {batch.region}
                </span>
              </p>
            </div>
            <StatusPill>{batch.trust}</StatusPill>
          </div>
          <div className="passport-image">
            <img src={batch.image} alt="Finished shea product" />
            <div className="image-caption">
              <span>
                <Check size={14} /> Public information only · ID docs protected
              </span>
              <span>Updated 20 Nov 2026</span>
            </div>
          </div>
          <div className="passport-section">
            <div className="passport-section-head">
              <div>
                <div className="eyebrow">Traceability & quality</div>
                <h2>{t.traceabilityHeading}</h2>
              </div>
              <select
                className="currency-inline"
                aria-label="Passport currency"
                value={currency}
                onChange={e => setCurrency(e.target.value as CurrencyCode)}
              >
                <option value="GHS">GHS</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
              </select>
            </div>
            <div className="trace-grid">
              <div>
                <small>Batch reference</small>
                <strong>{batch.id}</strong>
              </div>
              <div>
                <small>Production date</small>
                <strong>{batch.production || "Not recorded"}</strong>
              </div>
              <div>
                <small>Processing date</small>
                <strong>{batch.processing || "Not recorded"}</strong>
              </div>
              <div>
                <small>Processing method</small>
                <strong>{batch.method}</strong>
              </div>
              <div>
                <small>Available quantity</small>
                <strong>
                  {batch.quantity.toLocaleString()} {batch.unit}
                </strong>
              </div>
              <div>
                <small>Indicative price</small>
                <strong>
                  {formatIndicativePrice(batch.price, currency)} / kg
                  {currency !== "GHS" ? ` (GHS ${batch.price})` : ""}
                </strong>
              </div>
              <div>
                <small>Grade / buyer standard</small>
                <strong>{batch.grade || "Unrefined Grade A (Cosmetic)"}</strong>
              </div>
              <div>
                <small>Packaging format</small>
                <strong>{batch.packaging || "25kg food-grade tub"}</strong>
              </div>
              <div>
                <small>Self-reported quality note</small>
                <strong>{batch.qualityNote || "Clean-water kneaded"}</strong>
              </div>
            </div>
          </div>
          <div className="passport-section">
            <div className="eyebrow">Evidence trail</div>
            <h2>{t.evidenceHeading}</h2>
            <div className="evidence-timeline">
              {(["Processing", "Finished product", "Packaging"] as EvidenceStage[]).map(
                (stage, i) => {
                  const media = batch.evidenceMedia?.[stage] ?? [];
                  return (
                    <div className="evidence-step-wrap" key={stage}>
                      <div className="evidence-step">
                        <div className={`timeline-number ${batch.evidence[stage] ? "complete" : ""}`}>
                          {batch.evidence[stage] ? <Check size={15} /> : i + 1}
                        </div>
                        <div>
                          <strong>{stage}</strong>
                          <p>
                            {batch.evidence[stage]
                              ? `${batch.evidence[stage]} supporting ${batch.evidence[stage] === 1 ? "item" : "items"} attached`
                              : "No evidence attached for this stage"}
                          </p>
                        </div>
                        <span className={batch.evidence[stage] ? "available" : "muted"}>
                          {batch.evidence[stage] ? "Available" : "Skipped"}
                        </span>
                      </div>
                      {media.length > 0 && (
                        <div className="evidence-media-grid">
                          {media.map(item =>
                            item.mediaType === "video" ? (
                              <div className="evidence-media-card" key={item.id}>
                                <video controls preload="metadata" src={item.url} />
                                <small>{item.caption}</small>
                              </div>
                            ) : (
                              <button
                                type="button"
                                className="evidence-media-card"
                                key={item.id}
                                onClick={() => setLightboxMedia(item)}
                              >
                                <img src={item.url} alt={item.caption} />
                                <small>{item.caption}</small>
                              </button>
                            )
                          )}
                        </div>
                      )}
                    </div>
                  );
                }
              )}
            </div>
          </div>
          {lightboxMedia && (
            <div className="media-lightbox" onClick={() => setLightboxMedia(null)}>
              <div className="media-lightbox-inner" onClick={e => e.stopPropagation()}>
                <button
                  type="button"
                  className="lightbox-close"
                  aria-label="Close preview"
                  onClick={() => setLightboxMedia(null)}
                >
                  <X size={18} />
                </button>
                <img src={lightboxMedia.url} alt={lightboxMedia.caption} />
                <p>{lightboxMedia.caption}</p>
              </div>
            </div>
          )}
          <div className="disclaimer">
            <ShieldCheck size={18} />
            <span>
              <strong>How to read this status</strong> This record is supplier-submitted. Attached
              evidence and quality notes support the story but do not by itself establish
              laboratory quality, purity, certification or independent verification. Supplier ID
              documents remain private.
            </span>
          </div>
        </div>
        <aside className="passport-side">
          <div className="qr-card">
            <div className="eyebrow">Scan to share</div>
            <img src={qr} alt="QR code for product passport" />
            <strong>{batch.id}</strong>
            <p>Open this passport on any phone</p>
            <div className="qr-actions">
              <button className="button button-dark" onClick={copyLink}>
                <Copy size={15} /> Copy link
              </button>
              <a
                className="button button-outline"
                href={qr}
                target="_blank"
                rel="noreferrer"
              >
                <QrCode size={15} /> Open QR
              </a>
            </div>
          </div>
          <div className="enquire-card">
            <div className="eyebrow">Interested in this batch?</div>
            <h3>Start a conversation with the supplier.</h3>
            <button className="button button-primary" onClick={() => onEnquire(batch)}>
              <Send size={16} /> {t.sendEnquiry}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

function NewBatch({ save }: { save: (b: Batch) => void }) {
  const [step, setStep] = useState(1);
  const [offline, setOffline] = useState(false);
  const [form, setForm] = useState({
    name: "",
    type: "Raw shea butter",
    community: "Duko",
    quantity: "",
    price: "",
    production: "2026-12-01",
    method: "Traditional cold extraction",
    grade: "Unrefined Grade A (Cosmetic)",
    packaging: "25kg food-grade tub",
    qualityNote: "",
    description: "",
    image: "/images/shea-butter-raw.jpg",
  });
  const [evidence, setEvidence] = useState<Record<EvidenceStage, number>>({
    Processing: 0,
    "Finished product": 0,
    Packaging: 0,
  });
  const [evidenceNames, setEvidenceNames] = useState<Record<EvidenceStage, string[]>>({
    Processing: [],
    "Finished product": [],
    Packaging: [],
  });

  const update = (key: string, value: string) => setForm(f => ({ ...f, [key]: value }));

  const handleProductPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    void queueOfflineMedia(file, { recordClientId: crypto.randomUUID(), stage: "product-photo", filename: file.name })
      .then(() => toast(`Product photo "${file.name}" queued in protected browser storage.`))
      .catch(() => toast("This browser could not store the product photo offline."));
  };

  const addEvidence = (stage: EvidenceStage, files?: FileList | null) => {
    const selected = files && files.length > 0 ? Array.from(files) : [];
    const picked = selected.map(f => f.name);
    const addedCount = picked.length > 0 ? picked.length : 1;
    setEvidence(prev => ({ ...prev, [stage]: prev[stage] + addedCount }));
    if (picked.length > 0) {
      setEvidenceNames(prev => ({ ...prev, [stage]: [...prev[stage], ...picked] }));
      void Promise.all(selected.map(file => queueOfflineMedia(file, { recordClientId: crypto.randomUUID(), stage, filename: file.name })))
        .catch(() => toast("One or more evidence files could not be stored offline."));
    }
    toast(
      picked.length > 0
        ? `Queued ${picked.length} ${stage.toLowerCase()} file(s) locally.`
        : `Demo ${stage.toLowerCase()} upload queued locally — no file leaves this browser.`
    );
  };

  const submit = (status: BatchStatus) => {
    const b = createBatchRecord({ ...form, status, evidence });
    if (status === "Pending Sync") {
      void enqueueOfflineRecord("batch", { ...b, evidenceNames })
        .then(() => toast("Batch and media metadata saved to the persistent offline queue."))
        .catch(() => toast("Offline storage is unavailable; the batch was not queued."));
    }
    save(b);
  };

  return (
    <div className="page-wrap form-wrap">
      <div className="page-heading">
        <div>
          <div className="eyebrow">New traceability record</div>
          <h1>Create a batch</h1>
          <p>Save a draft at any point. Evidence is optional and can be added later.</p>
        </div>
        <div className="offline-toggle" onClick={() => setOffline(!offline)}>
          {offline ? <CloudOff size={16} /> : <Wifi size={16} />}{" "}
          {offline ? "Offline simulation" : "Online"}
          <span className={offline ? "toggle on" : "toggle"}>
            <i />
          </span>
        </div>
      </div>
      <div className="stepper">
        {["Batch details", "Processing", "Finished product", "Packaging"].map((s, i) => (
          <button
            className={step >= i + 1 ? "active" : ""}
            key={s}
            onClick={() => setStep(i + 1)}
          >
            <span>{i + 1}</span>
            {s}
          </button>
        ))}
      </div>
      <section className="form-panel">
        {step === 1 && (
          <>
            <div className="form-heading">
              <div>
                <div className="eyebrow">Step 1 of 4</div>
                <h2>Tell buyers about the batch</h2>
                <p>Start with the details that make this product findable.</p>
              </div>
              <span className="optional-label">Drafts can be incomplete</span>
            </div>
            <div className="form-grid">
              <label className="full">
                Product name
                <input
                  value={form.name}
                  onChange={e => update("name", e.target.value)}
                  placeholder="e.g. Northern Gold Shea Butter"
                />
              </label>
              <label>
                Product type
                <select value={form.type} onChange={e => update("type", e.target.value)}>
                  <option>Raw shea butter</option>
                  <option>Unrefined butter</option>
                  <option>Artisan butter</option>
                </select>
              </label>
              <label>
                Community
                <input value={form.community} onChange={e => update("community", e.target.value)} />
              </label>
              <label>
                Available quantity (kg)
                <input
                  type="number"
                  value={form.quantity}
                  onChange={e => update("quantity", e.target.value)}
                  placeholder="e.g. 480"
                />
              </label>
              <label>
                Indicative price / kg (GHS)
                <input
                  type="number"
                  value={form.price}
                  onChange={e => update("price", e.target.value)}
                  placeholder="GHS 42"
                />
              </label>
              <label>
                Production date
                <input
                  type="date"
                  value={form.production}
                  onChange={e => update("production", e.target.value)}
                />
              </label>
              <label>
                Processing method
                <select value={form.method} onChange={e => update("method", e.target.value)}>
                  <option>Traditional cold extraction</option>
                  <option>Solar-assisted extraction</option>
                  <option>Other method</option>
                </select>
              </label>
              <label>
                Intended standard / grade (self-reported)
                <select value={form.grade} onChange={e => update("grade", e.target.value)}>
                  <option>Unrefined Grade A (Cosmetic)</option>
                  <option>Food & Cosmetic Unrefined</option>
                  <option>Artisan Standard</option>
                </select>
              </label>
              <label>
                Packaging format
                <select value={form.packaging} onChange={e => update("packaging", e.target.value)}>
                  <option>25kg food-grade tub</option>
                  <option>50kg lined export drum</option>
                  <option>20kg sealed jerrycan</option>
                </select>
              </label>
              <label className="full">
                Quality & handling note (optional)
                <input
                  value={form.qualityNote}
                  onChange={e => update("qualityNote", e.target.value)}
                  placeholder="e.g. Clean-water kneaded, low moisture, no chemical solvents"
                />
              </label>
              <label className="full">
                Product picture (shown on Marketplace & Passport)
                <div className="photo-picker">
                  <img className="photo-preview" src={form.image} alt="Selected product preview" />
                  <div className="photo-picker-controls">
                    <label className="button button-outline upload-btn-label">
                      <Upload size={15} /> Upload product photo
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleProductPhotoUpload}
                        hidden
                      />
                    </label>
                    <small>Or pick a demonstration shea photo:</small>
                    <div className="photo-presets">
                      {[
                        ["Raw butter", "/images/shea-butter-raw.jpg"],
                        ["Export batch", "/images/shea-export-batch.jpg"],
                        ["Shea & nuts", "/images/shea-hero.jpg"],
                      ].map(([label, src]) => (
                        <button
                          key={src}
                          type="button"
                          className={`preset-chip ${form.image === src ? "active" : ""}`}
                          onClick={() => update("image", src)}
                        >
                          <img src={src} alt={label} />
                          <span>{label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </label>
              <label className="full">
                Product description
                <textarea
                  value={form.description}
                  onChange={e => update("description", e.target.value)}
                  placeholder="Describe what makes this batch useful to a buyer…"
                />
              </label>
            </div>
          </>
        )}
        {step > 1 && (
          <EvidenceEditor
            stage={(["Processing", "Finished product", "Packaging"] as EvidenceStage[])[step - 2]}
            count={
              evidence[
                (["Processing", "Finished product", "Packaging"] as EvidenceStage[])[step - 2]
              ]
            }
            files={
              evidenceNames[
                (["Processing", "Finished product", "Packaging"] as EvidenceStage[])[step - 2]
              ]
            }
            onUpload={addEvidence}
          />
        )}
      </section>
      <div className="form-footer">
        <button className="text-button" onClick={() => submit(offline ? "Pending Sync" : "Draft")}>
          Save as draft
        </button>
        <div>
          <button className="button button-outline" onClick={() => setStep(Math.max(1, step - 1))}>
            Back
          </button>
          {step < 4 ? (
            <button className="button button-dark" onClick={() => setStep(step + 1)}>
              Continue <ArrowRight size={16} />
            </button>
          ) : (
            <button
              className="button button-primary"
              onClick={() => submit(offline ? "Pending Sync" : "Published")}
            >
              <Check size={16} /> {offline ? "Save & queue sync" : "Publish batch"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function EvidenceEditor({
  stage,
  count,
  files,
  onUpload,
}: {
  stage: EvidenceStage;
  count: number;
  files: string[];
  onUpload: (stage: EvidenceStage, files?: FileList | null) => void;
}) {
  const prompts: Record<EvidenceStage, string> = {
    Processing: "Show roasting, crushing, kneading or extraction in one short story.",
    "Finished product": "Help buyers see the appearance and consistency of the final butter.",
    Packaging: "Show containers, batch labels and finished product presentation.",
  };
  return (
    <div className="evidence-editor">
      <div className="form-heading">
        <div>
          <div className="eyebrow">Optional evidence stage</div>
          <h2>{stage}</h2>
          <p>{prompts[stage]}</p>
        </div>
        <span className="skip-note">You can skip this stage</span>
      </div>
      <label className="upload-zone" style={{ display: "block" }}>
        <input
          type="file"
          accept="image/*,video/*"
          multiple
          hidden
          onChange={e => onUpload(stage, e.target.files)}
        />
        <div className="upload-icon">
          <Upload size={22} />
        </div>
        <strong>
          {count > 0
            ? `${count} ${count === 1 ? "item" : "items"} queued for ${stage}`
            : "Drop photos or a short video here"}
        </strong>
        <span>
          {files.length > 0
            ? files.join(" · ")
            : "JPG, PNG or MP4 · Optimised before upload · Max 50MB"}
        </span>
        <span className="button button-outline" style={{ marginTop: 10 }}>
          Choose files
        </span>
      </label>
      <div className="queue-row">
        <CloudOff size={16} />
        <span>Offline-ready queue</span>
        <small>Files stay queued until you are back online.</small>
      </div>
      <div className="stage-tip">
        <Sparkles size={16} />
        <span>
          <strong>Good to know:</strong> missing evidence does not automatically make a product
          untrustworthy.
        </span>
      </div>
    </div>
  );
}

function OfflineCentre({
  lang,
  batches,
  updateBatches,
}: {
  lang: Language;
  batches: Batch[];
  updateBatches: Dispatch<SetStateAction<Batch[]>>;
}) {
  const t = TRANSLATIONS[lang];
  const [state, setState] = useState<"Offline" | "Syncing" | "Synced">("Offline");
  const pending = batches.filter(b => b.status === "Pending Sync");
  const sync = () => {
    setState("Syncing");
    setTimeout(() => {
      updateBatches(bs => syncPendingBatches(bs));
      setState("Synced");
      toast("Sync complete — your batch is now available in the catalogue.");
    }, 900);
  };

  return (
    <div className="page-wrap">
      <div className="page-heading">
        <div>
          <div className="eyebrow">Offline-first workflow</div>
          <h1>{t.offlineTitle}</h1>
          <p>Keep recording when connectivity is unreliable. Sync when it returns.</p>
        </div>
        <button className="button button-primary" onClick={sync} disabled={state === "Syncing"}>
          <Cloud size={16} /> {state === "Syncing" ? "Syncing…" : t.syncNow}
        </button>
      </div>
      <div className="offline-status-card">
        <div className="offline-orb">
          <CloudOff size={28} />
        </div>
        <div>
          <StatusPill tone={state === "Synced" ? "green" : "slate"}>{state}</StatusPill>
          <h2>{state === "Synced" ? "Everything is up to date." : "You are working offline."}</h2>
          <p>
            {state === "Synced"
              ? "Your local records have been safely synchronised."
              : "New records and media metadata will stay on this device until you sync."}
          </p>
        </div>
        <div className="offline-number">
          <strong>{pending.length}</strong>
          <span>pending records</span>
        </div>
      </div>
      <div className="sync-steps">
        <div className="sync-step done">
          <span>01</span>
          <div>
            <strong>Save locally</strong>
            <p>Records are stored in IndexedDB/local browser storage.</p>
          </div>
          <Check size={18} />
        </div>
        <div className="sync-step">
          <span>02</span>
          <div>
            <strong>Queue media</strong>
            <p>Photos and video metadata wait safely in the upload queue.</p>
          </div>
          <CloudOff size={18} />
        </div>
        <div className={`sync-step ${state === "Synced" ? "done" : ""}`}>
          <span>03</span>
          <div>
            <strong>Sync on return</strong>
            <p>Reopen the app or choose Sync now when connected.</p>
          </div>
          {state === "Synced" ? <Check size={18} /> : <Wifi size={18} />}
        </div>
      </div>
      <div className="panel offline-safety">
        <div className="panel-head">
          <div>
            <div className="eyebrow">Queue safety</div>
            <h2>Nothing gets discarded</h2>
          </div>
        </div>
        <div className="safety-grid">
          <div>
            <ShieldCheck size={18} />
            <span>Unique client IDs prevent duplicate records.</span>
          </div>
          <div>
            <CloudOff size={18} />
            <span>Failed sync preserves local data for retry.</span>
          </div>
          <div>
            <Upload size={18} />
            <span>Media remains queued until upload confirmation.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function SavedBatches({
  currency,
  batches,
  savedIds,
  onToggleSave,
  select,
  onBrowseMarket,
}: {
  currency: CurrencyCode;
  batches: Batch[];
  savedIds: string[];
  onToggleSave: (batchId: string) => void;
  select: (b: Batch) => void;
  onBrowseMarket: () => void;
}) {
  const saved = batches.filter(b => savedIds.includes(b.id));
  return (
    <div className="page-wrap">
      <div className="page-heading">
        <div>
          <div className="eyebrow">Buyer shortlist</div>
          <h1>Saved batches</h1>
          <p>Compare shortlisted shea batches and open their digital passports before ordering.</p>
        </div>
        <button className="button button-primary" onClick={onBrowseMarket}>
          <Store size={17} /> Browse marketplace
        </button>
      </div>
      {saved.length === 0 ? (
        <section className="panel" style={{ padding: "28px" }}>
          <h2 style={{ marginTop: 0 }}>No saved batches yet</h2>
          <p style={{ color: "var(--muted)" }}>
            Use the bookmark icon on any marketplace card to shortlist batches for comparison.
          </p>
          <button className="button button-dark" onClick={onBrowseMarket}>
            Explore marketplace <ArrowRight size={15} />
          </button>
        </section>
      ) : (
        <div className="market-grid">
          {saved.map(batch => (
            <article className="product-card" key={batch.id}>
              <div className="product-image">
                <img src={batch.image} alt="" />
                <StatusPill>{batch.trust}</StatusPill>
                <button
                  className="save-button saved"
                  aria-label={`Remove ${batch.name} from saved`}
                  onClick={() => onToggleSave(batch.id)}
                >
                  <Bookmark size={16} fill="currentColor" />
                </button>
              </div>
              <div className="product-card-body">
                <div className="eyebrow">
                  {batch.type} · {batch.region}
                </div>
                <h3>{batch.name}</h3>
                <p>
                  {batch.supplier} · {batch.community}
                </p>
                <div className="product-meta">
                  <span>
                    <strong>
                      {batch.quantity.toLocaleString()} {batch.unit}
                    </strong>
                    <small>available</small>
                  </span>
                  <span>
                    <strong>{formatIndicativePrice(batch.price, currency)}</strong>
                    <small>per kg</small>
                  </span>
                </div>
                <div className="card-footer">
                  <span className="evidence-count">
                    <FileCheck2 size={15} />{" "}
                    {Object.values(batch.evidence).reduce((a, b) => a + b, 0)} evidence items
                  </span>
                  <button className="text-button" onClick={() => select(batch)}>
                    View passport <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function Enquiries({
  role,
  enquiries,
  onReply,
  onOpenPassport,
}: {
  role: Role;
  enquiries: Enquiry[];
  onReply: (enquiryId: string, text: string) => void;
  onOpenPassport: (batchId: string) => void;
}) {
  const [selectedId, setSelectedId] = useState<string>(enquiries[0]?.id ?? "");
  const [draft, setDraft] = useState("");
  const [targetLang, setTargetLang] = useState<TranslatorLanguage>("dag");
  const [translatedPreview, setTranslatedPreview] = useState<string>("");
  const active = enquiries.find(e => e.id === selectedId) ?? enquiries[0];

  const handleReply = () => {
    if (!active || !draft.trim()) {
      toast("Please write a message before saving.");
      return;
    }
    onReply(active.id, draft.trim());
    setDraft("");
    toast("Demo message saved. No external message was sent.");
  };

  const handleTranslateLast = () => {
    if (!active?.messages.length) return;
    const last = active.messages[active.messages.length - 1];
    setTranslatedPreview(translateDemoMessage(last.text, targetLang));
  };

  const handleTranslateDraft = () => {
    if (!draft.trim()) {
      toast("Type a message first to translate it.");
      return;
    }
    setDraft(translateDemoMessage(draft, targetLang));
    toast(`Translated draft to ${TRANSLATOR_LANGUAGE_LABELS[targetLang]} (demo).`);
  };

  return (
    <div className="page-wrap">
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            {role === "buyer" ? "Direct supplier messaging" : "Buyer conversations"}
          </div>
          <h1>{role === "buyer" ? "My enquiries" : "Enquiries"}</h1>
          <p>
            {role === "buyer"
              ? "Track your purchase requests and supplier responses in one place."
              : "Respond with context, not scattered messages."}
          </p>
        </div>
      </div>
      <div className="enquiry-layout">
        <div className="panel enquiry-list">
          <div className="panel-head">
            <h2>
              Inbox <span className="count-badge">{enquiries.length}</span>
            </h2>
          </div>
          {enquiries.map(item => (
            <button
              key={item.id}
              className={`enquiry-item ${active?.id === item.id ? "selected" : ""}`}
              onClick={() => setSelectedId(item.id)}
            >
              <span className="avatar buyer-avatar">{item.buyerInitials}</span>
              <span>
                <strong>{item.buyerName}</strong>
                <small>
                  {item.company} · {item.time}
                </small>
                <b>{item.preview}</b>
              </span>
              {item.status === "New" && <i />}
            </button>
          ))}
        </div>
        {active && (
          <div className="panel conversation">
            <div className="conversation-head">
              <div className="avatar buyer-avatar">{active.buyerInitials}</div>
              <div>
                <strong>{active.buyerName}</strong>
                <span>{active.company} · Buyer enquiry</span>
              </div>
              <StatusPill tone={active.status === "Replied" ? "green" : "gold"}>
                {active.status}
              </StatusPill>
            </div>
            <div className="conversation-body">
              {active.messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`message ${msg.sender === "buyer" ? "buyer-message" : ""}`}
                >
                  <small>
                    {msg.sender === "supplier" ? "Supplier · " : "Buyer · "}
                    {msg.time}
                  </small>
                  <p>{msg.text}</p>
                </div>
              ))}
              <div className="translator-bar">
                <Languages size={15} />
                <span>Global trade translator</span>
                <select
                  aria-label="Target translation language"
                  value={targetLang}
                  onChange={e => {
                    setTargetLang(e.target.value as TranslatorLanguage);
                    setTranslatedPreview("");
                  }}
                >
                  {(Object.keys(TRANSLATOR_LANGUAGE_LABELS) as TranslatorLanguage[]).map(code => (
                    <option key={code} value={code}>
                      {TRANSLATOR_LANGUAGE_LABELS[code]}
                    </option>
                  ))}
                </select>
                <button type="button" className="filter-button" onClick={handleTranslateLast}>
                  Translate latest
                </button>
              </div>
              {translatedPreview && (
                <div className="translated-box">
                  <small>Demo translation · {TRANSLATOR_LANGUAGE_LABELS[targetLang]}</small>
                  <p>{translatedPreview}</p>
                </div>
              )}
              <div className="context-card">
                <div className="eyebrow">About this enquiry</div>
                <strong>{active.batchName}</strong>
                <span>
                  {active.batchId} · {active.batchQuantity} {active.batchUnit} available ·{" "}
                  {active.batchCurrency} {active.batchPrice} / kg
                </span>
                <button
                  className="text-button"
                  onClick={() => onOpenPassport(active.batchId)}
                >
                  Open passport <ArrowRight size={14} />
                </button>
              </div>
              <textarea
                value={draft}
                onChange={e => setDraft(e.target.value)}
                placeholder="Write a response in any language…"
              />
              <div className="conversation-footer">
                <span>
                  <ShieldCheck size={15} /> Contact details stay private until you choose to share
                  them.
                </span>
                <div className="conversation-actions">
                  <button type="button" className="button button-outline" onClick={handleTranslateDraft}>
                    <Languages size={15} /> Translate draft
                  </button>
                  <button className="button button-primary" onClick={handleReply}>
                    <Send size={15} /> Save response
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Assistant() {
  const [prompt, setPrompt] = useState("");
  const [answer, setAnswer] = useState("");
  const [targetLang, setTargetLang] = useState<TranslatorLanguage>("fr");
  const run = () => {
    const trimmed = prompt.trim();
    if (!trimmed) return;
    setAnswer(
      trimmed.toLowerCase().includes("translate")
        ? translateDemoMessage(
            "Hello, we are interested in 200kg of Northern Gold Shea Butter in 25kg containers.",
            targetLang
          )
        : "Here is a grounded draft based only on the information you provided: Creamy, unrefined shea butter from Duko, Savelugu, made with traditional cold extraction. Packaged in 25kg food-grade tubs for cosmetic and food buyers."
    );
  };
  return (
    <div className="page-wrap assistant-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">Optional productivity tool</div>
          <h1>AI business assistant</h1>
          <p>Turn your own batch notes into clearer buyer-facing language.</p>
        </div>
        <StatusPill tone="gold">Demo assistant</StatusPill>
      </div>
      <div className="assistant-grid">
        <div className="assistant-intro">
          <div className="assistant-orb">
            <Sparkles size={28} />
          </div>
          <h2>Grounded help for everyday work.</h2>
          <p>
            This demo assistant does not invent origin, quality, certification or verification
            claims. In production, connect a model API to enable live responses.
          </p>
          <div className="suggestion-list">
            <button onClick={() => setPrompt("Write a professional product description")}>
              Write a product description <ArrowRight size={15} />
            </button>
            <button onClick={() => setPrompt("Translate this for a buyer")}>
              Translate or simplify <ArrowRight size={15} />
            </button>
            <button onClick={() => setPrompt("Suggest a response to my enquiry")}>
              Suggest an enquiry response <ArrowRight size={15} />
            </button>
          </div>
        </div>
        <div className="assistant-chat">
          <div className="chat-label" style={{ justifyContent: "space-between", width: "100%" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Sparkles size={15} /> SheaLink assistant & global translator
            </span>
            <select
              aria-label="Assistant translation language"
              className="currency-inline"
              value={targetLang}
              onChange={e => setTargetLang(e.target.value as TranslatorLanguage)}
            >
              {(Object.keys(TRANSLATOR_LANGUAGE_LABELS) as TranslatorLanguage[]).map(code => (
                <option key={code} value={code}>
                  {TRANSLATOR_LANGUAGE_LABELS[code]}
                </option>
              ))}
            </select>
          </div>
          <div className="chat-bubble assistant-bubble">
            Tell me what you need help with. I’ll work only with the details you have recorded.
          </div>
          {answer && <div className="chat-bubble assistant-bubble">{answer}</div>}
          <div className="chat-input">
            <input
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              placeholder="e.g. Write a product description"
            />
            <button onClick={run}>
              <ArrowRight size={17} />
            </button>
          </div>
          <small>Demo response · not connected to a live AI API</small>
        </div>
      </div>
    </div>
  );
}

function Reviewer({
  batches,
  onOpenRecord,
}: {
  batches: Batch[];
  onOpenRecord: (batchId: string) => void;
}) {
  const awaitingCount = batches.filter(b => b.trust !== "Reviewed").length;
  const evidenceTotal = batches.reduce(
    (sum, b) => sum + Object.values(b.evidence).reduce((a, c) => a + c, 0),
    0
  );

  return (
    <div className="page-wrap">
      <div className="page-heading">
        <div>
          <div className="eyebrow">Internal review workspace</div>
          <h1>Verification dashboard</h1>
          <p>A reviewer-ready structure for future claims review — no external partners are implied.</p>
        </div>
        <StatusPill tone="gold">Reviewer preview</StatusPill>
      </div>
      <div className="reviewer-banner">
        <ShieldCheck size={20} />
        <div>
          <strong>Keep statuses separate</strong>
          <span>Evidence attached is not the same as Reviewed or Externally verified.</span>
        </div>
      </div>
      <div className="review-grid">
        <div className="review-stat">
          <small>Awaiting review</small>
          <strong>{awaitingCount}</strong>
          <span>Supplier records</span>
        </div>
        <div className="review-stat">
          <small>Evidence attached</small>
          <strong>{evidenceTotal}</strong>
          <span>Across demo batches</span>
        </div>
        <div className="review-stat">
          <small>External claims</small>
          <strong>0</strong>
          <span>No partners configured</span>
        </div>
      </div>
      <section className="panel">
        <div className="panel-head">
          <div>
            <div className="eyebrow">Review queue</div>
            <h2>Batch claims</h2>
          </div>
          <button
            className="filter-button"
            onClick={() => toast("Showing all demonstration batch claims.")}
          >
            <Filter size={15} /> Filter queue
          </button>
        </div>
        {batches.map(b => (
          <div className="review-row" key={b.id}>
            <span className="avatar">{b.supplier.slice(0, 2)}</span>
            <div>
              <strong>{b.name}</strong>
              <small>
                {b.id} · {b.supplier}
              </small>
            </div>
            <StatusPill tone={b.trust === "Reviewed" ? "green" : "gold"}>{b.trust}</StatusPill>
            <button className="button button-outline" onClick={() => onOpenRecord(b.id)}>
              Open record
            </button>
          </div>
        ))}
      </section>
    </div>
  );
}

function Profile({
  lang,
  setLang,
  privateDocs,
  onAddDoc,
}: {
  lang: Language;
  setLang: (l: Language) => void;
  privateDocs: PrivateDocument[];
  onAddDoc: (docType: PrivateDocument["docType"]) => void;
}) {
  const [docType, setDocType] = useState<PrivateDocument["docType"]>("Ghana Card");
  return (
    <div className="page-wrap">
      <div className="page-heading">
        <div>
          <div className="eyebrow">Supplier profile</div>
          <h1 className="inline-verified">
            Akosua Asante
            <VerifiedSupplierTick verified={privateDocs.length > 0} />
          </h1>
          <p>Manage what buyers can see about Zali Shea Women’s Co-op.</p>
        </div>
      </div>
      <section className="panel profile-panel">
        <div className="profile-hero">
          <div className="profile-avatar">ZA</div>
          <div>
            <h2 className="inline-verified">
              Zali Shea Women’s Co-op
              <VerifiedSupplierTick verified={privateDocs.length > 0} />
            </h2>
            <p>Duko, Savelugu · Northern Region · Women-led cooperative</p>
          </div>
          <StatusPill>
            {privateDocs.length > 0 ? "ID Verified on file" : "Public profile active"}
          </StatusPill>
        </div>
        <div className="form-grid">
          <label>
            Business name
            <input defaultValue="Zali Shea Women’s Co-op" />
          </label>
          <label>
            Community
            <input defaultValue="Duko" />
          </label>
          <label>
            Phone number (private until shared)
            <input defaultValue="+233 24 000 1842" />
          </label>
          <label>
            Preferred language
            <select value={lang} onChange={e => setLang(e.target.value as Language)}>
              <option value="en">English</option>
              <option value="dag">Dagbani (Demo)</option>
              <option value="fr">Français (Demo)</option>
            </select>
          </label>
        </div>
        <div className="private-doc">
          <ShieldCheck size={18} />
          <div>
            <strong>Private verification documents ({privateDocs.length})</strong>
            <span>
              Upload Ghana Card or Co-op Registration to earn the supplier verification blue tick.
              Files remain private and never appear on public passports.
            </span>
          </div>
          <select
            aria-label="Document type"
            value={docType}
            onChange={e => setDocType(e.target.value)}
            className="currency-inline"
          >
            <option value="Ghana Card">Ghana Card</option>
            <option value="Cooperative Registration">Cooperative Registration</option>
            <option value="Compliance Document">Compliance Document</option>
          </select>
          <button className="button button-outline" onClick={() => onAddDoc(docType)}>
            <Upload size={15} /> Add document
          </button>
        </div>
        <div className="private-doc-list">
          {privateDocs.map(doc => (
            <div className="private-doc-item" key={doc.id}>
              <Lock size={15} />
              <div>
                <strong>{doc.title}</strong>
                <small>
                  {doc.docType} · Added {doc.uploadedAt}
                </small>
              </div>
              <StatusPill tone="slate">{doc.visibility} only</StatusPill>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function Home() {
  const [location, navigate] = useLocation();
  const [role, setRole] = useState<Role>(
    () => (localStorage.getItem("shealink-role") as Role) || "supplier"
  );
  const [lang, setLang] = useState<Language>(
    () => (localStorage.getItem("shealink-lang") as Language) || "en"
  );
  const [currency, setCurrency] = useState<CurrencyCode>(
    () => (localStorage.getItem("shealink-currency") as CurrencyCode) || "GHS"
  );
  const [batches, setBatches] = useState<Batch[]>(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("shealink-batches") || "null") as Batch[] | null;
      if (!stored) return DEMO_BATCHES;
      return stored.map(b => {
        const match = DEMO_BATCHES.find(d => d.id === b.id);
        const image = b.image?.includes("unsplash.com")
          ? match?.image || "/images/shea-butter-raw.jpg"
          : b.image;
        return {
          ...b,
          image,
          supplierVerified: b.supplierVerified ?? match?.supplierVerified ?? true,
        };
      });
    } catch {
      return DEMO_BATCHES;
    }
  });
  const [enquiries, setEnquiries] = useState<Enquiry[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("shealink-enquiries") || "null") || DEMO_ENQUIRIES;
    } catch {
      return DEMO_ENQUIRIES;
    }
  });
  const [privateDocs, setPrivateDocs] = useState<PrivateDocument[]>(() => {
    try {
      return (
        JSON.parse(localStorage.getItem("shealink-private-docs") || "null") || DEMO_PRIVATE_DOCS
      );
    } catch {
      return DEMO_PRIVATE_DOCS;
    }
  });
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("shealink-saved") || "null") || ["SL-2026-041"];
    } catch {
      return ["SL-2026-041"];
    }
  });

  const handleToggleSave = (batchId: string) => {
    setSavedIds(prev => {
      const exists = prev.includes(batchId);
      const next = exists ? prev.filter(id => id !== batchId) : [batchId, ...prev];
      localStorage.setItem("shealink-saved", JSON.stringify(next));
      toast(exists ? "Removed from saved batches." : "Batch saved to your buyer shortlist.");
      return next;
    });
  };

  const setAndPersistRole = (r: Role) => {
    setRole(r);
    localStorage.setItem("shealink-role", r);
  };

  const setAndPersistLang = (l: Language) => {
    setLang(l);
    localStorage.setItem("shealink-lang", l);
  };

  const setAndPersistCurrency = (c: CurrencyCode) => {
    setCurrency(c);
    localStorage.setItem("shealink-currency", c);
  };

  const updateBatches: Dispatch<SetStateAction<Batch[]>> = updater => {
    setBatches(prev => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      localStorage.setItem("shealink-batches", JSON.stringify(next));
      return next;
    });
  };

  const updateEnquiries: Dispatch<SetStateAction<Enquiry[]>> = updater => {
    setEnquiries(prev => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      localStorage.setItem("shealink-enquiries", JSON.stringify(next));
      return next;
    });
  };

  const handleAddPrivateDoc = (docType: PrivateDocument["docType"] = "Ghana Card") => {
    const newDoc: PrivateDocument = {
      id: `DOC-${Date.now()}`,
      title:
        docType === "Ghana Card"
          ? `Ghana Card — Verified Processor (${privateDocs.length + 1})`
          : `${docType} (${privateDocs.length + 1})`,
      docType,
      uploadedAt: "2026-12-01",
      visibility: "Private",
    };
    setPrivateDocs(prev => {
      const next = [newDoc, ...prev];
      localStorage.setItem("shealink-private-docs", JSON.stringify(next));
      return next;
    });
    toast(`${docType} added privately — supplier verification blue tick active.`);
  };

  const saveBatch = (b: Batch) => {
    updateBatches(prev => [b, ...prev]);
    toast(b.status === "Published" ? "Batch published — passport created." : "Batch saved locally.");
    navigate(`/app/passport/${b.id}`);
  };

  const handleEnquire = (batch: Batch) => {
    const newEnquiry = createEnquiryRecord(batch);
    updateEnquiries(prev => [newEnquiry, ...prev]);
    toast("Enquiry saved to the supplier dashboard.");
  };

  const handleReply = (enquiryId: string, text: string) => {
    updateEnquiries(prev =>
      prev.map(item =>
        item.id === enquiryId
          ? {
              ...item,
              status: role === "supplier" ? "Replied" : item.status,
              messages: [
                ...item.messages,
                { sender: role === "buyer" ? "buyer" : "supplier", time: "Just now", text },
              ],
            }
          : item
      )
    );
  };

  if (location === "/" || location === "") {
    return (
      <Landing
        lang={lang}
        setLang={setAndPersistLang}
        onEnter={r => {
          setAndPersistRole(r);
          navigate(r === "buyer" ? "/app/marketplace" : "/app/dashboard");
        }}
      />
    );
  }

  const passportId = location.match(/\/app\/passport\/(.+)/)?.[1];
  const selected = passportId ? batches.find(b => b.id === passportId) || DEMO_BATCHES[0] : null;
  const page = location.split("/")[2] || "dashboard";
  const newEnquiriesCount = enquiries.filter(e => e.status === "New").length;

  if (location === "/signup") {
    return <SignupPage />;
  }

  if (selected) {
    return (
      <AppShell
        role={role}
        setRole={setAndPersistRole}
        lang={lang}
        setLang={setAndPersistLang}
        page="passport"
        newEnquiriesCount={newEnquiriesCount}
        savedCount={savedIds.length}
      >
        <Passport
          lang={lang}
          currency={currency}
          setCurrency={setAndPersistCurrency}
          batch={selected}
          privateDocsCount={privateDocs.length}
          back={() => navigate("/app/marketplace")}
          onEnquire={handleEnquire}
        />
      </AppShell>
    );
  }

  let content: React.ReactNode;
  if (page === "dashboard") {
    content = (
      <Dashboard
        role={role}
        lang={lang}
        batches={batches}
        savedCount={savedIds.length}
        enquiriesCount={enquiries.length}
        newEnquiriesCount={newEnquiriesCount}
        select={b => navigate(`/app/passport/${b.id}`)}
        onNew={() => navigate("/app/new-batch")}
        onBrowseMarket={() => navigate("/app/marketplace")}
      />
    );
  } else if (page === "batches") {
    content = (
      <Batches
        batches={batches}
        select={b => navigate(`/app/passport/${b.id}`)}
        onNew={() => navigate("/app/new-batch")}
      />
    );
  } else if (page === "marketplace") {
    content = (
      <Marketplace
        lang={lang}
        currency={currency}
        setCurrency={setAndPersistCurrency}
        batches={batches}
        privateDocsCount={privateDocs.length}
        savedIds={savedIds}
        onToggleSave={handleToggleSave}
        select={b => navigate(`/app/passport/${b.id}`)}
      />
    );
  } else if (page === "saved") {
    content = (
      <SavedBatches
        currency={currency}
        batches={batches}
        savedIds={savedIds}
        onToggleSave={handleToggleSave}
        select={b => navigate(`/app/passport/${b.id}`)}
        onBrowseMarket={() => navigate("/app/marketplace")}
      />
    );
  } else if (page === "new-batch") {
    content = <NewBatch save={saveBatch} />;
  } else if (page === "offline") {
    content = <OfflineCentre lang={lang} batches={batches} updateBatches={updateBatches} />;
  } else if (page === "enquiries") {
    content = (
      <Enquiries
        role={role}
        enquiries={enquiries}
        onReply={handleReply}
        onOpenPassport={id => navigate(`/app/passport/${id}`)}
      />
    );
  } else if (page === "assistant") {
    content = <Assistant />;
  } else if (page === "operations") {
    content = <LiveWorkspace />;
  } else if (page === "reviewer") {
    content = (
      <Reviewer batches={batches} onOpenRecord={id => navigate(`/app/passport/${id}`)} />
    );
  } else if (page === "profile") {
    content = (
      <Profile
        lang={lang}
        setLang={setAndPersistLang}
        privateDocs={privateDocs}
        onAddDoc={handleAddPrivateDoc}
      />
    );
  } else {
    content = (
      <Dashboard
        role={role}
        lang={lang}
        batches={batches}
        savedCount={savedIds.length}
        enquiriesCount={enquiries.length}
        newEnquiriesCount={newEnquiriesCount}
        select={b => navigate(`/app/passport/${b.id}`)}
        onNew={() => navigate("/app/new-batch")}
        onBrowseMarket={() => navigate("/app/marketplace")}
      />
    );
  }

  return (
    <AppShell
      role={role}
      setRole={setAndPersistRole}
      lang={lang}
      setLang={setAndPersistLang}
      page={page}
      newEnquiriesCount={newEnquiriesCount}
      savedCount={savedIds.length}
    >
      {content}
    </AppShell>
  );
}
