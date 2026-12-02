export function assertPrivateEvidenceKey(key: string, organisationId: number) {
  if (!Number.isInteger(organisationId) || organisationId <= 0 || !key.startsWith(`private/evidence/${organisationId}/`) || key.includes("..") || key.includes("\\")) {
    throw new Error("Evidence storage object is not owned by this organisation.");
  }
}
