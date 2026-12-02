import { describe, expect, it } from "vitest";
import { TRPCError } from "@trpc/server";
import { assertPermission, assertPositiveQuantity, assertSafeMedia } from "./authorization";

describe("organisation authorization", () => {
  it("allows a field agent to write sourcing but not members", () => {
    expect(() => assertPermission({ role: "Field Agent", status: "active" }, "sourcing.write")).not.toThrow();
    expect(() => assertPermission({ role: "Field Agent", status: "active" }, "members.manage")).toThrow(TRPCError);
  });
  it("denies missing, suspended, and cross-organisation memberships", () => {
    expect(() => assertPermission(null, "sourcing.read")).toThrow(TRPCError);
    expect(() => assertPermission({ role: "Owner", status: "suspended" }, "sourcing.write")).toThrow(TRPCError);
  });
  it("rejects invalid quantities and unsafe media", () => {
    expect(() => assertPositiveQuantity(0)).toThrow(TRPCError);
    expect(() => assertPositiveQuantity(12)).not.toThrow();
    expect(() => assertSafeMedia("application/pdf", 100)).toThrow(TRPCError);
    expect(() => assertSafeMedia("image/jpeg", 26 * 1024 * 1024)).toThrow(TRPCError);
    expect(() => assertSafeMedia("image/jpeg", 100)).not.toThrow();
  });
});
