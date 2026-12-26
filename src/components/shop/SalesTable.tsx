import { format } from "date-fns";

import type { Sale } from "@/data/shop-data";
import { useShopData } from "@/components/shop/ShopDataProvider";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type SalesTableProps = { sales: Sale[]; showCustomer?: boolean };

export function SalesTable({ sales, showCustomer = false }: SalesTableProps) {
  const { shopSettings } = useShopData();
  const currency = shopSettings?.currency ?? "MAD";

  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="pl-5">Date</TableHead>
          <TableHead>Product</TableHead>
          {showCustomer && <TableHead>Customer</TableHead>}
          <TableHead className="text-right">Qty</TableHead>
          <TableHead className="pr-5 text-right">Total</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sales.map((sale) => (
          <TableRow key={sale.id}>
            <TableCell className="whitespace-nowrap pl-5 text-muted-foreground">
              {format(new Date(sale.date), showCustomer ? "MMM d, yyyy · HH:mm" : "MMM d")}
            </TableCell>
            <TableCell className="min-w-36 font-medium">{sale.productName}</TableCell>
            {showCustomer && (
              <TableCell className="text-muted-foreground">{sale.customer}</TableCell>
            )}
            <TableCell className="text-right tabular-nums">{sale.quantity}</TableCell>
            <TableCell className="whitespace-nowrap pr-5 text-right font-semibold tabular-nums">
              {sale.total.toLocaleString("en-US")}{" "}
              <span className="text-xs font-normal text-muted-foreground">{currency}</span>
            </TableCell>
          </TableRow>
        ))}
        {sales.length === 0 && (
          <TableRow>
            <TableCell
              colSpan={showCustomer ? 5 : 4}
              className="h-28 text-center text-muted-foreground"
            >
              No sales match your filters.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}
