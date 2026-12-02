import { describe, expect, it } from "vitest";
import { buildTraceGraph, reconcileQuantities, validateContribution, validateProcessingInputs } from "./services/traceability";
import { applyStockDeduction, calculateSale, isPaymentCompleted, priceSaleLinesFromCatalog } from "./services/pos";

describe("complete genealogy invariants", () => {
  it("traces collector source membership through merged batches without inventing allocation proportions", () => {
    const result = buildTraceGraph({
      contributions: [
        { id: "c1", collectorId: "collector-1", batchId: "batch-a", quantity: 10 },
        { id: "c2", collectorId: "collector-2", batchId: "batch-a", quantity: 20 },
        { id: "c3", collectorId: "collector-3", batchId: "batch-b", quantity: 15 },
      ],
      inputs: [{ batchId: "batch-a", quantity: 30 }, { batchId: "batch-b", quantity: 15 }],
      outputs: [{ lotId: "lot-1", quantity: 42 }, { lotId: "lot-2", quantity: 2 }],
    });
    expect(result.lotToSourceBatches.get("lot-1")).toEqual(["batch-a", "batch-b"]);
    expect(result.lotToContributions.get("lot-1")?.map(item => item.id)).toEqual(["c1", "c2", "c3"]);
    expect(result.contributionToLots.get("c3")).toEqual(["lot-1", "lot-2"]);
    expect(result).not.toHaveProperty("lotSourceAllocations");
  });

  it("rejects duplicate batches and quantities exceeding the available input", () => {
    const available = new Map([["batch-a", 30], ["batch-b", 15]]);
    expect(() => validateProcessingInputs([{ batchId: "batch-a", quantity: 10 }, { batchId: "batch-a", quantity: 20 }], available)).toThrow("same input batch");
    expect(() => validateProcessingInputs([{ batchId: "batch-a", quantity: 31 }], available)).toThrow("exceeds the available");
    expect(() => validateProcessingInputs([{ batchId: "missing", quantity: 1 }], available)).toThrow("not available");
    expect(() => validateProcessingInputs([{ batchId: "batch-a", quantity: 30 }], available)).not.toThrow();
  });

  it("flags processing loss and validates contribution limits", () => {
    expect(reconcileQuantities(45, 42)).toMatchObject({ difference: 3, status: "difference_flagged" });
    expect(reconcileQuantities(45, 44.999)).toMatchObject({ status: "matched" });
    expect(() => reconcileQuantities(-1, 0)).toThrow("finite and non-negative");
    expect(validateContribution(12, 10)).toMatchObject({ valid: false });
    expect(validateContribution(8, 10)).toMatchObject({ valid: true });
  });
});

describe("POS invariants", () => {
  it("calculates multiple sale lines and discounts without floating point leakage", () => {
    expect(calculateSale([{ productId: "p1", quantity: 2, unitPrice: 12.5 }, { productId: "p2", quantity: 1, unitPrice: 5 }], 3)).toEqual({ subtotal: 30, discount: 3, total: 27 });
  });

  it("uses catalog prices instead of client-submitted prices and combines duplicate lines", () => {
    expect(priceSaleLinesFromCatalog([
      { productId: "p1", quantity: 1 }, { productId: 1, quantity: 2 },
    ], [{ id: 1, sellingPrice: "12.50" }])).toEqual([{ productId: "1", quantity: 3, unitPrice: 12.5 }]);
    expect(() => priceSaleLinesFromCatalog([{ productId: "p2", quantity: 1 }], [{ id: "p1", sellingPrice: 10 }])).toThrow("not available");
  });

  it("only treats paid status as completed payment", () => {
    expect(isPaymentCompleted("paid")).toBe(true);
    expect(isPaymentCompleted("pending")).toBe(false);
    expect(isPaymentCompleted("failed")).toBe(false);
    expect(isPaymentCompleted("cancelled")).toBe(false);
  });

  it("rejects overselling and deducts valid stock", () => {
    expect(() => applyStockDeduction(4, 5)).toThrow("Insufficient stock");
    expect(applyStockDeduction(10, 3.25)).toBe(6.75);
  });
});
