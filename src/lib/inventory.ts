export type InventoryStatus = "In stock" | "Low stock" | "Out of stock";

// Same rule as the dashboard's low-stock count in the API.
export function getInventoryStatus(stock: number, lowStockThreshold: number): InventoryStatus {
  if (stock <= 0) return "Out of stock";
  if (stock <= lowStockThreshold) return "Low stock";
  return "In stock";
}
