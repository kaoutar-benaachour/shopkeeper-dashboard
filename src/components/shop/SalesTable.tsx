import { format } from "date-fns";

import type { Sale } from "@/data/shop-data";
import { ProductTile } from "@/components/shop/Zellige";
import { useShopData } from "@/components/shop/ShopDataProvider";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type SalesTableProps = { sales: Sale[]; showCustomer?: boolean; emptyMessage?: string };

export function SalesTable({
  sales,
  showCustomer = false,
  emptyMessage = "No sales match your filters.",
}: SalesTableProps) {
  const { shopSettings } = useShopData();
  const currency = shopSettings?.currency ?? "MAD";

  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="pl-5">Product</TableHead>
          {showCustomer && <TableHead className="hidden md:table-cell">Customer</TableHead>}
          <TableHead className="hidden sm:table-cell">Date</TableHead>
          <TableHead className="text-right">Qty</TableHead>
          <TableHead className="pr-5 text-right">Total</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sales.map((sale) => {
          const date = format(new Date(sale.date), showCustomer ? "MMM d, yyyy, HH:mm" : "MMM d");
          return (
            <TableRow key={sale.id}>
              <TableCell className="py-3 pl-5">
                <div className="flex items-center gap-3">
                  <ProductTile name={sale.productName} />
                  <div className="min-w-0">
                    <p className="font-medium">{sale.productName}</p>
                    <p
                      className={`text-[13px] text-muted-foreground ${showCustomer ? "md:hidden" : ""}`}
                    >
                      {sale.customer}
                    </p>
                    <p className="text-[13px] text-muted-foreground sm:hidden">{date}</p>
                  </div>
                </div>
              </TableCell>
              {showCustomer && (
                <TableCell className="hidden md:table-cell">{sale.customer}</TableCell>
              )}
              <TableCell className="hidden whitespace-nowrap text-muted-foreground sm:table-cell">
                {date}
              </TableCell>
              <TableCell className="text-right tabular-nums">{sale.quantity}</TableCell>
              <TableCell className="whitespace-nowrap pr-5 text-right font-semibold tabular-nums">
                {sale.total.toLocaleString("en-US")}{" "}
                <span className="text-xs font-normal text-muted-foreground">{currency}</span>
              </TableCell>
            </TableRow>
          );
        })}
        {sales.length === 0 && (
          <TableRow className="hover:bg-transparent">
            <TableCell
              colSpan={showCustomer ? 5 : 4}
              className="h-32 text-center text-muted-foreground"
            >
              {emptyMessage}
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}
