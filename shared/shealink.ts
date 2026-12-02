export type Role = "supplier" | "buyer";
export type Language = "en" | "dag" | "fr";
export type TranslatorLanguage = "en" | "dag" | "fr" | "es" | "ar";
export type CurrencyCode = "GHS" | "USD" | "EUR" | "GBP";
export type BatchStatus = "Published" | "Draft" | "Pending Sync" | "Sold Out";
export type EvidenceStage = "Processing" | "Finished product" | "Packaging";
export type TrustStatus = "Self-reported" | "Evidence attached" | "Reviewed" | "Externally verified";

export type EvidenceMediaItem = {
  id: string;
  mediaType: "photo" | "video";
  url: string;
  caption: string;
};

export type Batch = {
  id: string;
  name: string;
  supplier: string;
  supplierVerified?: boolean;
  region: string;
  district: string;
  community: string;
  quantity: number;
  unit: string;
  price: number;
  currency: string;
  type: string;
  status: BatchStatus;
  production: string;
  processing: string;
  method: string;
  grade: string;
  packaging: string;
  qualityNote: string;
  description: string;
  image: string;
  evidence: Record<EvidenceStage, number>;
  evidenceMedia?: Record<EvidenceStage, EvidenceMediaItem[]>;
  trust: TrustStatus;
};

export type PrivateDocument = {
  id: string;
  title: string;
  docType: "Ghana Card" | "Cooperative Registration" | "Compliance Document" | string;
  uploadedAt: string;
  visibility: "Private";
};

export type EnquiryMessage = {
  sender: "buyer" | "supplier";
  time: string;
  text: string;
};

export type Enquiry = {
  id: string;
  batchId: string;
  batchName: string;
  batchQuantity: number;
  batchUnit: string;
  batchPrice: number;
  batchCurrency: string;
  buyerName: string;
  buyerInitials: string;
  company: string;
  time: string;
  preview: string;
  status: "New" | "Replied";
  messages: EnquiryMessage[];
};

/**
 * Indicative demo FX rates relative to 1 GHS (for buyer comprehension only, not live FX).
 */
export const INDICATIVE_RATES_FROM_GHS: Record<CurrencyCode, number> = {
  GHS: 1,
  USD: 0.065,
  EUR: 0.06,
  GBP: 0.051,
};

export function convertIndicativePrice(amountGhs: number, currency: CurrencyCode): number {
  const rate = INDICATIVE_RATES_FROM_GHS[currency] ?? 1;
  return Number((amountGhs * rate).toFixed(2));
}

export function formatIndicativePrice(amountGhs: number, currency: CurrencyCode): string {
  const converted = convertIndicativePrice(amountGhs, currency);
  return `${currency} ${converted.toLocaleString(undefined, {
    minimumFractionDigits: currency === "GHS" ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export const TRANSLATOR_LANGUAGE_LABELS: Record<TranslatorLanguage, string> = {
  en: "English",
  dag: "Dagbani",
  fr: "Français (French)",
  es: "Español (Spanish)",
  ar: "العربية (Arabic)",
};

/**
 * Deterministic demo trade translator for buyer-supplier communication across global languages.
 * Clearly labelled in UI as a demo translation utility (not a live translation API).
 */
export function translateDemoMessage(text: string, targetLang: TranslatorLanguage): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  const lower = trimmed.toLowerCase();

  if (targetLang === "dag") {
    if (lower.includes("200kg") || lower.includes("interested") || lower.includes("packaging")) {
      return "[Dagbani demo] Ti bɔri la kpam ŋɔ (200kg) ni ti baŋ di daa ni di kpaŋmaŋa soya (25kg). Timmi ti lahibali.";
    }
    return `[Dagbani demo] Lahibali ŋɔ: "${trimmed}" — Kpam shɛhira ni daa yɛltɔɣa.`;
  }

  if (targetLang === "fr") {
    if (lower.includes("200kg") || lower.includes("interested") || lower.includes("packaging")) {
      return "[Français démo] Bonjour, nous sommes intéressés par 200 kg de ce lot de beurre de karité non raffiné. Pouvez-vous confirmer le délai et le conditionnement en seaux de 25 kg ?";
    }
    return `[Français démo] Traduction commerciale : "${trimmed}"`;
  }

  if (targetLang === "es") {
    if (lower.includes("200kg") || lower.includes("interested") || lower.includes("packaging")) {
      return "[Español demo] Hola, nos interesa adquirir 200 kg de este lote de manteca de karité sin refinar. ¿Pueden confirmar el tiempo de entrega y envases de 25 kg?";
    }
    return `[Español demo] Traducción comercial: "${trimmed}"`;
  }

  if (targetLang === "ar") {
    if (lower.includes("200kg") || lower.includes("interested") || lower.includes("packaging")) {
      return "[العربية تجريبي] مرحباً، نحن مهتمون بشراء 200 كجم من زبدة الشيا غير المكررة. هل يمكنكم تأكيد مدة التجهيز والتعبئة في عبوات 25 كجم؟";
    }
    return `[العربية تجريبي] ترجمة تجارية: "${trimmed}"`;
  }

  if (lower.includes("kpam") || lower.includes("ti bɔri")) {
    return "[English demo] Hello, we are interested in this shea butter batch and would like to confirm availability and 25kg packaging.";
  }
  return `[English demo] ${trimmed}`;
}

export const TRANSLATIONS: Record<
  Language,
  {
    heroKicker: string;
    heroTitleTop: string;
    heroTitleEm: string;
    heroSubtitle: string;
    exploreSupplier: string;
    browseMarketplace: string;
    openDemo: string;
    navDashboard: string;
    navBatches: string;
    navMarketplace: string;
    navEnquiries: string;
    navOffline: string;
    navAssistant: string;
    createBatch: string;
    supplierGreeting: string;
    buyerGreeting: string;
    marketTitle: string;
    passportTitle: string;
    traceabilityHeading: string;
    evidenceHeading: string;
    sendEnquiry: string;
    offlineTitle: string;
    syncNow: string;
  }
> = {
  en: {
    heroKicker: "Digital traceability for shea",
    heroTitleTop: "Proof that travels",
    heroTitleEm: "with the batch.",
    heroSubtitle:
      "SheaLink helps women-led processors in Northern Ghana turn everyday production records into buyer confidence, better visibility and global market access.",
    exploreSupplier: "Explore supplier demo",
    browseMarketplace: "Browse the marketplace",
    openDemo: "Open demo",
    navDashboard: "Dashboard",
    navBatches: "My batches",
    navMarketplace: "Marketplace",
    navEnquiries: "Enquiries",
    navOffline: "Offline centre",
    navAssistant: "AI assistant",
    createBatch: "Create new batch",
    supplierGreeting: "Good morning, Akosua.",
    buyerGreeting: "Find your next reliable batch.",
    marketTitle: "Source with more confidence.",
    passportTitle: "Digital product passport",
    traceabilityHeading: "From origin to finished product",
    evidenceHeading: "Three stages, one clear story",
    sendEnquiry: "Send enquiry",
    offlineTitle: "Offline centre",
    syncNow: "Sync now",
  },
  dag: {
    heroKicker: "Kpam tuma soŋgbɔŋ lahibali",
    heroTitleTop: "Shɛhira din chana",
    heroTitleEm: "ni kpam maa zaa.",
    heroSubtitle:
      "SheaLink sɔŋdi paɣaba ban maani kpam Tuduu polo (Northern Ghana) ka bɛ wuhiri daabihi bɛ tuma ni pili shɛm ni yɛlimaŋli.",
    exploreSupplier: "Kpe maana tuma shee",
    browseMarketplace: "Kpɛhi daa ni",
    openDemo: "Yooi demo",
    navDashboard: "Tuma shee",
    navBatches: "N kpam nima",
    navMarketplace: "Daa ni",
    navEnquiries: "Bɔhisi",
    navOffline: "Poɣu zuɣu ka shɛli",
    navAssistant: "AI sɔŋda",
    createBatch: "Sabimi kpam palli",
    supplierGreeting: "Dasuba, Akosua.",
    buyerGreeting: "Nyɛmi kpam din mali shɛhira.",
    marketTitle: "Daa kpam ni yɛlimaŋli.",
    passportTitle: "Kpam shɛhira gbaŋ",
    traceabilityHeading: "Di ni pili shɛm hali ni di naabu",
    evidenceHeading: "Soya ata, lahibali yini",
    sendEnquiry: "Timmi bɔhigu",
    offlineTitle: "Poɣu zuɣu tuma shee",
    syncNow: "Timmi pumpoŋɔ",
  },
  fr: {
    heroKicker: "Traçabilité numérique du karité",
    heroTitleTop: "La preuve qui voyage",
    heroTitleEm: "avec chaque lot.",
    heroSubtitle:
      "SheaLink aide les coopératives de femmes du Nord du Ghana à transformer leurs registres de production en confiance acheteur et en accès aux marchés mondiaux.",
    exploreSupplier: "Espace productrice",
    browseMarketplace: "Parcourir le marché",
    openDemo: "Ouvrir la démo",
    navDashboard: "Tableau de bord",
    navBatches: "Mes lots",
    navMarketplace: "Marché B2B",
    navEnquiries: "Demandes",
    navOffline: "Centre hors-ligne",
    navAssistant: "Assistant IA",
    createBatch: "Créer un lot",
    supplierGreeting: "Bonjour, Akosua.",
    buyerGreeting: "Trouvez votre prochain lot fiable.",
    marketTitle: "Achetez en toute confiance.",
    passportTitle: "Passeport numérique du produit",
    traceabilityHeading: "De l'origine au produit fini",
    evidenceHeading: "Trois étapes, un récit clair",
    sendEnquiry: "Envoyer une demande",
    offlineTitle: "Centre hors-ligne",
    syncNow: "Synchroniser",
  },
};

export const DEMO_PRIVATE_DOCS: PrivateDocument[] = [
  {
    id: "DOC-001",
    title: "Ghana Card — Akosua Asante (GHA-724819203-4)",
    docType: "Ghana Card",
    uploadedAt: "2026-11-12",
    visibility: "Private",
  },
  {
    id: "DOC-002",
    title: "Zali Shea Women’s Co-op Registration",
    docType: "Cooperative Registration",
    uploadedAt: "2026-11-12",
    visibility: "Private",
  },
];

/**
 * Determine whether a supplier has a verified identity/registration document on file.
 * Grants the supplier blue verification tick without claiming batch lab certification.
 */
export function isSupplierVerified(
  batch: Pick<Batch, "supplier" | "supplierVerified">,
  privateDocsCount: number,
  activeSupplierName = "Zali Shea Women’s Co-op"
): boolean {
  if (batch.supplier === activeSupplierName) {
    return privateDocsCount > 0;
  }
  return Boolean(batch.supplierVerified);
}

export const DEMO_BATCHES: Batch[] = [
  {
    id: "SL-2026-041",
    name: "Northern Gold Shea Butter",
    supplier: "Zali Shea Women’s Co-op",
    supplierVerified: true,
    region: "Northern",
    district: "Savelugu",
    community: "Duko",
    quantity: 480,
    unit: "kg",
    price: 42,
    currency: "GHS",
    type: "Raw shea butter",
    status: "Published",
    production: "2026-11-18",
    processing: "2026-11-20",
    method: "Traditional cold extraction",
    grade: "Unrefined Grade A (Cosmetic)",
    packaging: "25kg food-grade tub",
    qualityNote: "Filtered water kneading, low moisture, ivory-cream finish",
    description:
      "Creamy, unrefined shea butter made in small batches with low-heat kneading and filtered water.",
    image: "/images/shea-butter-raw.jpg",
    evidence: { Processing: 3, "Finished product": 2, Packaging: 2 },
    evidenceMedia: {
      Processing: [
        { id: "EM-1", mediaType: "photo", url: "/images/shea-hero.jpg", caption: "Sorted & roasted shea kernels" },
        { id: "EM-2", mediaType: "photo", url: "/images/shea-butter-raw.jpg", caption: "Clean-water kneading stage" },
      ],
      "Finished product": [
        { id: "EM-3", mediaType: "photo", url: "/images/shea-butter-raw.jpg", caption: "Unrefined ivory-cream butter" },
      ],
      Packaging: [
        { id: "EM-4", mediaType: "photo", url: "/images/shea-export-batch.jpg", caption: "25kg food-grade sealed tub" },
      ],
    },
    trust: "Evidence attached",
  },
  {
    id: "SL-2026-037",
    name: "Savanna Gold Unrefined Butter",
    supplier: "Kpatinga Women Processors",
    supplierVerified: false,
    region: "Upper East",
    district: "Bolgatanga East",
    community: "Kpatinga",
    quantity: 1200,
    unit: "kg",
    price: 38,
    currency: "GHS",
    type: "Unrefined butter",
    status: "Published",
    production: "2026-10-29",
    processing: "2026-11-02",
    method: "Solar-assisted extraction",
    grade: "Food & Cosmetic Unrefined",
    packaging: "50kg lined export drum",
    qualityNote: "Sun-dried kernels, clean sorting before roasting",
    description:
      "A full-bodied batch with a soft, nutty aroma, prepared for bulk cosmetic manufacturing.",
    image: "/images/shea-export-batch.jpg",
    evidence: { Processing: 2, "Finished product": 3, Packaging: 1 },
    evidenceMedia: {
      Processing: [
        { id: "EM-5", mediaType: "photo", url: "/images/shea-hero.jpg", caption: "Sun-dried kernels before roasting" },
      ],
      "Finished product": [
        { id: "EM-6", mediaType: "photo", url: "/images/shea-butter-raw.jpg", caption: "Filtered unrefined batch texture" },
      ],
      Packaging: [
        { id: "EM-7", mediaType: "photo", url: "/images/shea-export-batch.jpg", caption: "50kg lined export drum" },
      ],
    },
    trust: "Reviewed",
  },
  {
    id: "SL-2026-044",
    name: "Duko Artisan Batch",
    supplier: "Zali Shea Women’s Co-op",
    supplierVerified: true,
    region: "Northern",
    district: "Savelugu",
    community: "Duko",
    quantity: 85,
    unit: "kg",
    price: 45,
    currency: "GHS",
    type: "Artisan butter",
    status: "Draft",
    production: "2026-11-28",
    processing: "",
    method: "Traditional cold extraction",
    grade: "Artisan Unrefined",
    packaging: "20kg sealed jerrycan",
    qualityNote: "Small-batch manual kneading",
    description: "Draft record — add packaging evidence before publishing.",
    image: "/images/shea-hero.jpg",
    evidence: { Processing: 1, "Finished product": 0, Packaging: 0 },
    trust: "Self-reported",
  },
];

export const DEMO_ENQUIRIES: Enquiry[] = [
  {
    id: "ENQ-001",
    batchId: "SL-2026-041",
    batchName: "Northern Gold Shea Butter",
    batchQuantity: 480,
    batchUnit: "kg",
    batchPrice: 42,
    batchCurrency: "GHS",
    buyerName: "Jasmine Mills",
    buyerInitials: "JM",
    company: "Northstar Naturals",
    time: "18 min ago",
    preview: "Interested in 200kg of Northern Gold…",
    status: "New",
    messages: [
      {
        sender: "buyer",
        time: "18 min ago",
        text: "Hello, we are interested in 200kg of the Northern Gold Shea Butter batch for a small cosmetics run. Could you confirm lead time and whether the product is available in 25kg containers?",
      },
    ],
  },
  {
    id: "ENQ-002",
    batchId: "SL-2026-037",
    batchName: "Savanna Gold Unrefined Butter",
    batchQuantity: 1200,
    batchUnit: "kg",
    batchPrice: 38,
    batchCurrency: "GHS",
    buyerName: "David K.",
    buyerInitials: "DK",
    company: "Kindred Formulations",
    time: "Yesterday",
    preview: "Could you share your packaging options?",
    status: "New",
    messages: [
      {
        sender: "buyer",
        time: "Yesterday",
        text: "Could you share your packaging options and minimum order quantity for Savanna Gold Unrefined Butter?",
      },
    ],
  },
];

/**
 * Derive initial trust status from attached evidence counts.
 * Missing evidence stays "Self-reported"; attaching any stage yields "Evidence attached".
 */
export function computeTrustStatus(
  evidence: Record<EvidenceStage, number>
): Extract<TrustStatus, "Self-reported" | "Evidence attached"> {
  const total = Object.values(evidence).reduce((sum, count) => sum + count, 0);
  return total > 0 ? "Evidence attached" : "Self-reported";
}

/**
 * Filter published batches for the buyer marketplace by search query, region, and product type.
 */
export function filterMarketplaceBatches(
  batches: Batch[],
  filters: { query?: string; region?: string; productType?: string }
): Batch[] {
  const q = (filters.query ?? "").trim().toLowerCase();
  const region = filters.region ?? "All regions";
  const productType = filters.productType ?? "All product types";

  return batches.filter(batch => {
    if (batch.status !== "Published") return false;
    if (q) {
      const haystack = `${batch.name} ${batch.supplier} ${batch.community}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    if (region !== "All regions" && batch.region !== region) return false;
    if (productType !== "All product types" && batch.type !== productType) return false;
    return true;
  });
}

/**
 * Transition all Pending Sync batches to Published when offline queue sync completes.
 */
export function syncPendingBatches(batches: Batch[]): Batch[] {
  return batches.map(batch =>
    batch.status === "Pending Sync" ? { ...batch, status: "Published" } : batch
  );
}

/**
 * Build a new batch record from form inputs and optional stage evidence counts.
 */
export function createBatchRecord(input: {
  id?: string;
  name: string;
  type: string;
  community: string;
  quantity: string | number;
  price: string | number;
  production: string;
  method: string;
  grade?: string;
  packaging?: string;
  qualityNote?: string;
  description: string;
  image?: string;
  status: BatchStatus;
  evidence: Record<EvidenceStage, number>;
  evidenceMedia?: Record<EvidenceStage, EvidenceMediaItem[]>;
}): Batch {
  const randomSuffix = Math.floor(100 + Math.random() * 899);
  return {
    id: input.id ?? `SL-2026-${randomSuffix}`,
    name: input.name.trim() || "New shea butter batch",
    supplier: "Zali Shea Women’s Co-op",
    supplierVerified: true,
    region: "Northern",
    district: "Savelugu",
    community: input.community.trim() || "Duko",
    quantity: Number(input.quantity) || 0,
    unit: "kg",
    price: Number(input.price) || 0,
    currency: "GHS",
    type: input.type,
    status: input.status,
    production: input.production || "2026-12-01",
    processing: "",
    method: input.method || "Traditional cold extraction",
    grade: input.grade || "Unrefined Grade A (Cosmetic)",
    packaging: input.packaging || "25kg food-grade tub",
    qualityNote: input.qualityNote?.trim() || "Clean-water kneaded, supplier-reported handling",
    description: input.description.trim() || "Supplier-submitted batch record.",
    image: input.image || "/images/shea-butter-raw.jpg",
    evidence: { ...input.evidence },
    evidenceMedia: input.evidenceMedia,
    trust: computeTrustStatus(input.evidence),
  };
}

/**
 * Create a buyer enquiry record linked to a specific batch passport.
 */
export function createEnquiryRecord(
  batch: Batch,
  buyer: { name?: string; company?: string; message?: string } = {}
): Enquiry {
  const buyerName = buyer.name?.trim() || "Demo Buyer";
  const initials =
    buyerName
      .split(/\s+/)
      .slice(0, 2)
      .map(part => part[0]?.toUpperCase() ?? "")
      .join("") || "DB";
  const messageText =
    buyer.message?.trim() ||
    `Hello, we are interested in ${batch.name} (${batch.id}) and would like to confirm availability and packaging options.`;

  return {
    id: `ENQ-${Date.now()}`,
    batchId: batch.id,
    batchName: batch.name,
    batchQuantity: batch.quantity,
    batchUnit: batch.unit,
    batchPrice: batch.price,
    batchCurrency: batch.currency,
    buyerName,
    buyerInitials: initials,
    company: buyer.company?.trim() || "Demo Cosmetics Buyer",
    time: "Just now",
    preview: messageText.slice(0, 46) + (messageText.length > 46 ? "…" : ""),
    status: "New",
    messages: [{ sender: "buyer", time: "Just now", text: messageText }],
  };
}
