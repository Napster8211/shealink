export type Contribution = { id: string; collectorId: string; batchId: string; quantity: number };
export type BatchInput = { batchId: string; quantity: number };
export type LotOutput = { lotId: string; quantity: number };

export type TraceGraph = { contributions: Contribution[]; inputs: BatchInput[]; outputs: LotOutput[] };

export function reconcileQuantities(inputQuantity: number, outputQuantity: number, tolerance = 0.001) {
  if (!Number.isFinite(inputQuantity) || inputQuantity < 0 || !Number.isFinite(outputQuantity) || outputQuantity < 0) {
    throw new Error("Input and output quantities must be finite and non-negative.");
  }
  if (!Number.isFinite(tolerance) || tolerance < 0) throw new Error("Quantity tolerance must be finite and non-negative.");
  const difference = Number((inputQuantity - outputQuantity).toFixed(3));
  return { difference, status: Math.abs(difference) <= tolerance ? "matched" as const : "difference_flagged" as const };
}

/** Validate that an event does not consume duplicate or unavailable batch quantities. */
export function validateProcessingInputs(inputs: BatchInput[], availableByBatch: ReadonlyMap<string, number>) {
  if (inputs.length === 0) throw new Error("At least one processing input is required.");
  const seen = new Set<string>();
  for (const input of inputs) {
    if (!input.batchId || seen.has(input.batchId)) throw new Error("A processing event cannot list the same input batch more than once.");
    seen.add(input.batchId);
    const available = availableByBatch.get(input.batchId);
    if (!Number.isFinite(input.quantity) || input.quantity <= 0) throw new Error("Processing input quantities must be positive and finite.");
    if (available === undefined || !Number.isFinite(available) || available < 0) throw new Error("Processing input batch is not available.");
    if (input.quantity > available) throw new Error("Processing input exceeds the available batch quantity.");
  }
}

/**
 * Trace source membership only. The schema does not record per-output source allocations,
 * so this graph intentionally makes no claim about source proportions or quantities per lot.
 */
export function buildTraceGraph(graph: TraceGraph) {
  const batchToContributions = new Map<string, Contribution[]>();
  for (const contribution of graph.contributions) {
    const list = batchToContributions.get(contribution.batchId) ?? [];
    list.push(contribution);
    batchToContributions.set(contribution.batchId, list);
  }
  const sourceBatchIds = [...new Set(graph.inputs.map(input => input.batchId))];
  const lotToSourceBatches = new Map<string, string[]>();
  const lotToContributions = new Map<string, Contribution[]>();
  for (const output of graph.outputs) {
    const contributions = sourceBatchIds.flatMap(batchId => batchToContributions.get(batchId) ?? []);
    lotToSourceBatches.set(output.lotId, [...sourceBatchIds]);
    lotToContributions.set(output.lotId, [...new Map(contributions.map(item => [item.id, item])).values()]);
  }
  const contributionToLots = new Map<string, string[]>();
  for (const [lotId, contributions] of lotToContributions) {
    for (const contribution of contributions) {
      const lots = contributionToLots.get(contribution.id) ?? [];
      lots.push(lotId);
      contributionToLots.set(contribution.id, lots);
    }
  }
  return { lotToSourceBatches, lotToContributions, contributionToLots };
}

export function validateContribution(quantity: number, available: number) {
  if (!Number.isFinite(quantity) || quantity <= 0) return { valid: false, reason: "Quantity must be greater than zero." };
  if (!Number.isFinite(available) || available < 0) return { valid: false, reason: "Available quantity is invalid." };
  if (quantity > available) return { valid: false, reason: "Contribution exceeds available collection quantity." };
  return { valid: true as const };
}
