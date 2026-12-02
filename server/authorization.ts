import { TRPCError } from "@trpc/server";
import type { OrganisationMember } from "../drizzle/schema";

export const ORGANISATION_ROLES = ["Owner", "Administrator", "Field Agent", "Warehouse Officer", "Processing Officer", "Sales Officer", "Inventory Officer", "Reviewer"] as const;
export type OrganisationRole = (typeof ORGANISATION_ROLES)[number];

export const ROLE_PERMISSIONS: Record<OrganisationRole, readonly string[]> = {
  Owner: ["organisation.manage", "members.manage", "sourcing.write", "traceability.write", "evidence.write", "inventory.write", "sales.write", "finance.write", "review"],
  Administrator: ["organisation.manage", "members.manage", "sourcing.write", "traceability.write", "evidence.write", "inventory.write", "sales.write", "finance.write"],
  "Field Agent": ["sourcing.write"],
  "Warehouse Officer": ["sourcing.read", "traceability.write"],
  "Processing Officer": ["traceability.write", "evidence.write"],
  "Sales Officer": ["inventory.read", "sales.write", "marketplace.write"],
  "Inventory Officer": ["inventory.write", "inventory.read"],
  Reviewer: ["review", "traceability.read", "evidence.read"],
};

export function assertPermission(member: Pick<OrganisationMember, "role" | "status"> | null | undefined, permission: string) {
  if (!member || member.status !== "active" || !ROLE_PERMISSIONS[member.role as OrganisationRole]?.includes(permission)) {
    throw new TRPCError({ code: "FORBIDDEN", message: "You do not have permission to perform this organisation action." });
  }
}

export function assertPositiveQuantity(value: number, label = "quantity") {
  if (!Number.isFinite(value) || value <= 0) throw new TRPCError({ code: "BAD_REQUEST", message: `${label} must be greater than zero.` });
}

export function assertSafeMedia(mimeType: string, byteSize: number) {
  const allowed = new Set(["image/jpeg", "image/png", "image/webp", "video/mp4", "video/webm"]);
  if (!allowed.has(mimeType)) throw new TRPCError({ code: "BAD_REQUEST", message: "Unsupported evidence media type." });
  if (!Number.isInteger(byteSize) || byteSize <= 0 || byteSize > 25 * 1024 * 1024) throw new TRPCError({ code: "BAD_REQUEST", message: "Evidence files must be between 1 byte and 25 MB." });
}
