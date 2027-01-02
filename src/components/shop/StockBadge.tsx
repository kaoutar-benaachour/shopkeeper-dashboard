import { getInventoryStatus } from "@/lib/inventory";

const styles = {
  "In stock": "bg-success-soft text-success",
  "Low stock": "bg-warning-soft text-warning",
  "Out of stock": "bg-destructive/10 text-destructive",
};

export function StockBadge({ stock, threshold }: { stock: number; threshold: number }) {
  const status = getInventoryStatus(stock, threshold);

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${styles[status]}`}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {status}
    </span>
  );
}
