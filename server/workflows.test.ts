import { describe, expect, it } from "vitest";
import { buildTraceGraph, buildTraceabilityCode, reconcileQuantities, validateContribution } from "./services/traceability";
import { applyStockDeduction, calculateSale } from "./services/pos";

describe("complete genealogy invariants", () => {
  it("builds the collector-to-final-product passport code", () => {
    expect(buildTraceabilityCode({ collectorCode: "AS1", batchReference: "1005", processReference: "15", productCode: "01" })).toBe("AS1-1005-15-01");
  });
  it("traces three collector contributions through merged batches into a finished lot", () => {
    const result = buildTraceGraph({
      contributions: [
        { id: "c1", collectorId: "collector-1", batchId: "batch-a", quantity: 10 },
        { id: "c2", collectorId: "collector-2", batchId: "batch-a", quantity: 20 },
        { id: "c3", collectorId: "collector-3", batchId: "batch-b", quantity: 15 },
      ],
      inputs: [{ batchId: "batch-a", quantity: 30 }, { batchId: "batch-b", quantity: 15 }],
      outputs: [{ lotId: "lot-1", quantity: 42 }],
    });
    expect(result.lotToContributions.get("lot-1")?.map(item => item.id)).toEqual(["c1", "c2", "c3"]);
    expect(result.contributionToLots.get("c3")).toEqual(["lot-1"]);
  });
  it("flags unexplained processing loss and validates contribution limits", () => {
    expect(reconcileQuantities(45, 42)).toMatchObject({ difference: 3, status: "difference_flagged" });
    expect(reconcileQuantities(45, 44.999)).toMatchObject({ status: "matched" });
    expect(validateContribution(12, 10)).toMatchObject({ valid: false });
    expect(validateContribution(8, 10)).toMatchObject({ valid: true });
  });
});

describe("POS invariants", () => {
  it("calculates multiple sale lines and discount without floating point leakage", () => {
    expect(calculateSale([{ productId: "p1", quantity: 2, unitPrice: 12.5 }, { productId: "p2", quantity: 1, unitPrice: 5 }], 3)).toEqual({ subtotal: 30, discount: 3, total: 27 });
  });
  it("rejects overselling and deducts valid stock", () => {
    expect(() => applyStockDeduction(4, 5)).toThrow("Insufficient stock");
    expect(applyStockDeduction(10, 3.25)).toBe(6.75);
  });
});
