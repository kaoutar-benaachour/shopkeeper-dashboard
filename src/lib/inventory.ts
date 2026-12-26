export type InventoryStatus = "In stock" | "Low stock" | "Out of stock";

export function getInventoryStatus(stock: number): InventoryStatus {
  if (stock <= 0) return "Out of stock";
  if (stock <= 5) return "Low stock";
  return "In stock";
}
