import { describe, expect, it } from "vitest";
import {
  DEMO_BATCHES,
  DEMO_PRIVATE_DOCS,
  TRANSLATIONS,
  computeTrustStatus,
  convertIndicativePrice,
  createBatchRecord,
  createEnquiryRecord,
  filterMarketplaceBatches,
  formatIndicativePrice,
  isSupplierVerified,
  syncPendingBatches,
  translateDemoMessage,
} from "../shared/shealink";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

describe("SheaLink domain helpers", () => {
  it("keeps Self-reported and Evidence attached trust statuses distinct", () => {
    expect(
      computeTrustStatus({ Processing: 0, "Finished product": 0, Packaging: 0 })
    ).toBe("Self-reported");

    expect(
      computeTrustStatus({ Processing: 1, "Finished product": 0, Packaging: 0 })
    ).toBe("Evidence attached");
  });

  it("filters marketplace batches by published status, query, region, and product type", () => {
    const allPublished = filterMarketplaceBatches(DEMO_BATCHES, {});
    expect(allPublished.every(b => b.status === "Published")).toBe(true);
    expect(allPublished).toHaveLength(2);

    const northernOnly = filterMarketplaceBatches(DEMO_BATCHES, { region: "Northern" });
    expect(northernOnly.map(b => b.id)).toEqual(["SL-2026-041"]);

    const unrefinedOnly = filterMarketplaceBatches(DEMO_BATCHES, {
      productType: "Unrefined butter",
    });
    expect(unrefinedOnly.map(b => b.id)).toEqual(["SL-2026-037"]);

    const searchByCommunity = filterMarketplaceBatches(DEMO_BATCHES, { query: "kpatinga" });
    expect(searchByCommunity.map(b => b.id)).toEqual(["SL-2026-037"]);
  });

  it("transitions Pending Sync batches to Published without altering Drafts and preserves quality fields", () => {
    const pendingBatch = createBatchRecord({
      id: "SL-2026-999",
      name: "Offline Captured Batch",
      type: "Raw shea butter",
      community: "Duko",
      quantity: 250,
      price: 40,
      production: "2026-11-30",
      method: "Solar-assisted extraction",
      grade: "Food & Cosmetic Unrefined",
      packaging: "50kg lined export drum",
      qualityNote: "Low moisture, clean-water kneaded",
      description: "Queued offline",
      status: "Pending Sync",
      evidence: { Processing: 0, "Finished product": 0, Packaging: 0 },
    });

    expect(pendingBatch.production).toBe("2026-11-30");
    expect(pendingBatch.method).toBe("Solar-assisted extraction");
    expect(pendingBatch.grade).toBe("Food & Cosmetic Unrefined");
    expect(pendingBatch.packaging).toBe("50kg lined export drum");
    expect(pendingBatch.qualityNote).toBe("Low moisture, clean-water kneaded");
    expect(pendingBatch.trust).toBe("Self-reported");

    const synced = syncPendingBatches([pendingBatch, ...DEMO_BATCHES]);
    expect(synced.find(b => b.id === "SL-2026-999")?.status).toBe("Published");
    expect(synced.find(b => b.id === "SL-2026-044")?.status).toBe("Draft");
  });

  it("converts and formats indicative buyer currencies from GHS", () => {
    expect(convertIndicativePrice(100, "GHS")).toBe(100);
    expect(convertIndicativePrice(100, "USD")).toBe(6.5);
    expect(convertIndicativePrice(100, "EUR")).toBe(6);
    expect(convertIndicativePrice(100, "GBP")).toBe(5.1);

    expect(formatIndicativePrice(42, "GHS")).toBe("GHS 42");
    expect(formatIndicativePrice(42, "USD")).toBe("USD 2.73");
  });

  it("provides both English and Dagbani local-language translations", () => {
    expect(TRANSLATIONS.en.heroTitleTop).toBeTruthy();
    expect(TRANSLATIONS.dag.heroTitleTop).toBeTruthy();
    expect(TRANSLATIONS.dag.navMarketplace).not.toBe(TRANSLATIONS.en.navMarketplace);
  });

  it("keeps supplier identity and compliance documents private by default", () => {
    expect(DEMO_PRIVATE_DOCS.length).toBeGreaterThan(0);
    expect(DEMO_PRIVATE_DOCS.every(doc => doc.visibility === "Private")).toBe(true);
    expect(isSupplierVerified(DEMO_BATCHES[0], DEMO_PRIVATE_DOCS.length)).toBe(true);
    expect(isSupplierVerified(DEMO_BATCHES[0], 0)).toBe(false);
    expect(isSupplierVerified(DEMO_BATCHES[1], DEMO_PRIVATE_DOCS.length)).toBe(false);
  });

  it("translates trade messages across global buyer and supplier languages", () => {
    const sample = "Hello, we are interested in 200kg of shea butter in 25kg containers.";
    expect(translateDemoMessage(sample, "dag")).toContain("Dagbani demo");
    expect(translateDemoMessage(sample, "fr")).toContain("Français démo");
    expect(translateDemoMessage(sample, "es")).toContain("Español demo");
    expect(translateDemoMessage(sample, "ar")).toContain("العربية تجريبي");
    expect(TRANSLATIONS.fr.navMarketplace).toBe("Marché B2B");
  });

  it("creates buyer enquiries linked to the target batch passport", () => {
    const batch = DEMO_BATCHES[0];
    const enquiry = createEnquiryRecord(batch, {
      name: "Amina Mensah",
      company: "Accra Botanicals",
      message: "Requesting 100kg sample pricing.",
    });

    expect(enquiry.batchId).toBe(batch.id);
    expect(enquiry.batchName).toBe(batch.name);
    expect(enquiry.buyerInitials).toBe("AM");
    expect(enquiry.status).toBe("New");
    expect(enquiry.messages).toHaveLength(1);
  });
});

describe("tRPC router smoke checks", () => {
  it("returns null user for unauthenticated auth.me", async () => {
    const ctx: TrpcContext = {
      user: null,
      req: { protocol: "https", headers: {} } as TrpcContext["req"],
      res: {} as TrpcContext["res"],
    };
    const caller = appRouter.createCaller(ctx);
    await expect(caller.auth.me()).resolves.toBeNull();
  });
});
