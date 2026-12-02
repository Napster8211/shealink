export type SaleLine = { productId: string | number; quantity: number; unitPrice: number };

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

export function assertStockAvailable(stock: number, requested: number) {
  if (!Number.isFinite(stock) || !Number.isFinite(requested) || requested <= 0) throw new Error("Invalid stock quantity.");
  if (stock < requested) throw new Error("Insufficient stock.");
}

export function applyStockDeduction(stock: number, requested: number) {
  assertStockAvailable(stock, requested);
  return Number((stock - requested).toFixed(2));
}
