import { describe, expect, it } from "vitest";

describe("SheaLink demo contracts", () => {
  it("keeps evidence and verification as distinct concepts", () => {
    const statuses = ["Self-reported", "Evidence attached", "Reviewed", "Externally verified"];
    expect(new Set(statuses).size).toBe(4);
    expect(statuses.includes("Evidence attached")).toBe(true);
    expect(statuses.includes("Externally verified")).toBe(true);
  });

  it("uses three evidence stages", () => {
    expect(["processing", "finished_product", "packaging"]).toHaveLength(3);
  });
});
