export type SaleLine = { productId: string | number; quantity: number; unitPrice: number };
export type PricedProduct = { id: string | number; sellingPrice: number | string };

export function calculateSale(lines: SaleLine[], discount = 0) {
  if (!lines.length) throw new Error("A sale must contain at least one item.");
  if (!Number.isFinite(discount) || discount < 0) throw new Error("Discount cannot be negative.");
  const subtotal = lines.reduce((sum, line) => {
    if (!Number.isFinite(line.quantity) || line.quantity <= 0) throw new Error("Sale quantities must be positive.");
    if (!Number.isFinite(line.unitPrice) || line.unitPrice < 0) throw new Error("Sale prices cannot be negative.");
    return sum + line.quantity * line.unitPrice;
  }, 0);
  if (discount > subtotal) throw new Error("Discount cannot exceed the sale subtotal.");
  return { subtotal: Number(subtotal.toFixed(2)), discount: Number(discount.toFixed(2)), total: Number((subtotal - discount).toFixed(2)) };
}

/** Replace client prices with catalog prices and combine duplicate product lines. */
export function priceSaleLinesFromCatalog(lines: Array<{ productId: string | number; quantity: number }>, products: PricedProduct[]): SaleLine[] {
  if (!lines.length) throw new Error("A sale must contain at least one item.");
  const catalog = new Map(products.map(product => [String(product.id), Number(product.sellingPrice)]));
  const quantities = new Map<string, number>();
  for (const line of lines) {
    const id = String(line.productId);
    const price = catalog.get(id);
    if (price === undefined || !Number.isFinite(price) || price < 0) throw new Error("Product is not available in the organisation catalog.");
    if (!Number.isFinite(line.quantity) || line.quantity <= 0) throw new Error("Sale quantities must be positive.");
    quantities.set(id, (quantities.get(id) ?? 0) + line.quantity);
  }
  return [...quantities].map(([productId, quantity]) => ({ productId, quantity, unitPrice: catalog.get(productId)! }));
}

export function isPaymentCompleted(status: "paid" | "pending" | "failed" | "cancelled") {
  return status === "paid";
}

export function assertStockAvailable(stock: number, requested: number) {
  if (!Number.isFinite(stock) || !Number.isFinite(requested) || requested <= 0) throw new Error("Invalid stock quantity.");
  if (stock < requested) throw new Error("Insufficient stock.");
}

export function applyStockDeduction(stock: number, requested: number) {
  assertStockAvailable(stock, requested);
  return Number((stock - requested).toFixed(2));
}
