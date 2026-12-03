import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { format, isWithinInterval, parseISO, startOfDay } from "date-fns";
import { CalendarDays, RotateCcw } from "lucide-react";

import { AppLayout } from "@/components/shop/AppLayout";
import { SalesTable } from "@/components/shop/SalesTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { mockSales } from "@/data/shop-data";

export const Route = createFileRoute("/sales")({
  head: () => ({
    meta: [
      { title: "Sales | Atelier Shop Manager" },
      { name: "description", content: "Review shop transactions and filter sales by date." },
      { property: "og:title", content: "Sales | Atelier Shop Manager" },
      { property: "og:description", content: "Review shop transactions and filter sales by date." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SalesPage,
});

function SalesPage() {
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const filteredSales = useMemo(() => mockSales.filter((sale) => {
    const matchesSearch = `${sale.productName} ${sale.customer}`.toLowerCase().includes(search.toLowerCase());
    const saleDate = parseISO(sale.date);
    const afterStart = !fromDate || saleDate >= startOfDay(parseISO(fromDate));
    const beforeEnd = !toDate || saleDate < new Date(`${toDate}T23:59:59.999`);
    return matchesSearch && afterStart && beforeEnd;
  }), [fromDate, search, toDate]);
  const total = filteredSales.reduce((sum, sale) => sum + sale.total, 0);

  return (
    <AppLayout title="Sales" subtitle="Track your shop transactions" search={search} onSearchChange={setSearch}>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-sm text-muted-foreground">A clear view of every checkout.</p><h2 className="mt-1 font-display text-xl font-bold">Sales history</h2></div>
        <div className="text-right"><p className="text-xs text-muted-foreground">Filtered revenue</p><p className="mt-1 font-display text-lg font-bold tabular-nums">{total.toLocaleString("en-US")} <span className="text-sm font-medium text-muted-foreground">MAD</span></p></div>
      </div>
      <section className="border border-border bg-card" aria-label="Sales history">
        <div className="flex flex-col gap-3 border-b border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div><p className="font-display text-sm font-semibold">All transactions</p><p className="mt-1 text-xs text-muted-foreground">{filteredSales.length} sales recorded</p></div>
          <div className="flex flex-wrap items-end gap-2">
            <label className="grid gap-1 text-[11px] font-medium text-muted-foreground"><span>From</span><div className="relative"><CalendarDays className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2" /><Input aria-label="From date" type="date" value={fromDate} max={toDate || undefined} onChange={(event) => setFromDate(event.target.value)} className="h-9 w-[145px] pl-8 text-xs" /></div></label>
            <label className="grid gap-1 text-[11px] font-medium text-muted-foreground"><span>To</span><div className="relative"><CalendarDays className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2" /><Input aria-label="To date" type="date" value={toDate} min={fromDate || undefined} onChange={(event) => setToDate(event.target.value)} className="h-9 w-[145px] pl-8 text-xs" /></div></label>
            {(fromDate || toDate) && <Button variant="ghost" size="icon" aria-label="Clear date filter" title="Clear date filter" className="mb-0.5" onClick={() => { setFromDate(""); setToDate(""); }}><RotateCcw className="size-4" /></Button>}
          </div>
        </div>
        <SalesTable sales={filteredSales} showCustomer />
      </section>
      <p className="mt-3 text-xs text-muted-foreground">{fromDate || toDate ? `Filtered ${fromDate ? format(parseISO(fromDate), "MMM d, yyyy") : "all time"} – ${toDate ? format(parseISO(toDate), "MMM d, yyyy") : "today"}` : "Showing all recorded sales"}</p>
    </AppLayout>
  );
}