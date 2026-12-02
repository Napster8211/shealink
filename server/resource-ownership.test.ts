import { describe, expect, it } from "vitest";
import { assertPrivateEvidenceKey } from "./services/resource-ownership";
import { priceSaleLinesFromCatalog, isPaymentCompleted } from "./services/pos";
import { validateProcessingInputs } from "./services/traceability";

describe("resource ownership and safety regressions", () => {
  it("rejects evidence keys outside the organisation private evidence namespace", () => {
    expect(() => assertPrivateEvidenceKey("private/evidence/3/photo.jpg", 3)).not.toThrow();
    expect(() => assertPrivateEvidenceKey("private/evidence/4/photo.jpg", 3)).toThrow("not owned");
    expect(() => assertPrivateEvidenceKey("public/evidence/3/photo.jpg", 3)).toThrow("not owned");
    expect(() => assertPrivateEvidenceKey("private/evidence/3/../secret", 3)).toThrow("not owned");
  });
  it("rejects invalid quantities and duplicate processing input batches", () => {
    expect(() => validateProcessingInputs([{ batchId: "batch", quantity: 0 }], new Map([["batch", 2]]))).toThrow("positive");
    expect(() => validateProcessingInputs([{ batchId: "batch", quantity: 1 }, { batchId: "batch", quantity: 1 }], new Map([["batch", 2]]))).toThrow("same input batch");
  });
  it("uses catalog prices and excludes unpaid states from completed sales", () => {
    expect(priceSaleLinesFromCatalog([{ productId: 7, quantity: 1 }], [{ id: 7, sellingPrice: "8.25" }])[0].unitPrice).toBe(8.25);
    expect(() => priceSaleLinesFromCatalog([{ productId: 8, quantity: 1 }], [{ id: 7, sellingPrice: 8.25 }])).toThrow("not available");
    for (const status of ["pending", "failed", "cancelled"] as const) expect(isPaymentCompleted(status)).toBe(false);
    expect(isPaymentCompleted("paid")).toBe(true);
  });
});
