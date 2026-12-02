export type Contribution = { id: string; collectorId: string; batchId: string; quantity: number };
export type BatchInput = { batchId: string; quantity: number };
export type LotOutput = { lotId: string; quantity: number };

export type TraceGraph = { contributions: Contribution[]; inputs: BatchInput[]; outputs: LotOutput[] };

export function buildTraceabilityCode(parts: {
  collectorCode: string;
  batchReference: string;
  processReference: string;
  productCode: string;
}) {
  const clean = (value: string) => value.trim().toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return [parts.collectorCode, parts.batchReference, parts.processReference, parts.productCode].map(clean).filter(Boolean).join("-");
}

export function reconcileQuantities(inputQuantity: number, outputQuantity: number, tolerance = 0.001) {
  const difference = Number((inputQuantity - outputQuantity).toFixed(3));
  return { difference, status: Math.abs(difference) <= tolerance ? "matched" as const : "difference_flagged" as const };
}

export function buildTraceGraph(graph: TraceGraph) {
  const batchToContributions = new Map<string, Contribution[]>();
  for (const contribution of graph.contributions) {
    const list = batchToContributions.get(contribution.batchId) ?? [];
    list.push(contribution);
    batchToContributions.set(contribution.batchId, list);
  }
  const lotToContributions = new Map<string, Contribution[]>();
  for (const output of graph.outputs) {
    const contributions = graph.inputs.flatMap(input => batchToContributions.get(input.batchId) ?? []);
    lotToContributions.set(output.lotId, contributions);
  }
  const contributionToLots = new Map<string, string[]>();
  for (const [lotId, contributions] of lotToContributions) {
    for (const contribution of contributions) {
      const lots = contributionToLots.get(contribution.id) ?? [];
      lots.push(lotId);
      contributionToLots.set(contribution.id, lots);
    }
  }
  return { lotToContributions, contributionToLots };
}

export function validateContribution(quantity: number, available: number) {
  if (!Number.isFinite(quantity) || quantity <= 0) return { valid: false, reason: "Quantity must be greater than zero." };
  if (quantity > available) return { valid: false, reason: "Contribution exceeds available collection quantity." };
  return { valid: true as const };
}
