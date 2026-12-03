import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { format, parseISO } from "date-fns";
import { CalendarDays, ChevronLeft, ChevronRight, Plus, RotateCcw } from "lucide-react";
import { toast } from "sonner";

import { AppLayout } from "@/components/shop/AppLayout";
import { NewSaleDialog } from "@/components/shop/NewSaleDialog";
import { useShopData } from "@/components/shop/ShopDataProvider";
import { SalesTable } from "@/components/shop/SalesTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { NewSaleFormValues } from "@/lib/sales-validation";
import { fetchSales, type SalesPage } from "@/lib/shop-api";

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
  const { products, addSale, shopSettings } = useShopData();
  const currency = shopSettings?.currency ?? "MAD";
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [newSaleOpen, setNewSaleOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [salesPage, setSalesPage] = useState<SalesPage | null>(null);
  const [salesLoading, setSalesLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setSalesLoading(true);
    fetchSales({
      page,
      ...(fromDate ? { from: fromDate } : {}),
      ...(toDate ? { to: toDate } : {}),
      ...(search ? { search } : {}),
    })
      .then((result) => {
        if (!cancelled) setSalesPage(result);
      })
      .catch((error: unknown) => {
        if (!cancelled)
          toast.error(error instanceof Error ? error.message : "Could not load sales.");
      })
      .finally(() => {
        if (!cancelled) setSalesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [fromDate, toDate, search, page, refreshKey]);

  const filteredSales = salesPage?.data ?? [];
  const total = salesPage?.filteredRevenue ?? 0;

  const saveSale = async (values: NewSaleFormValues) => {
    try {
      await addSale(values.productId, values.quantity, values.customerName);
      setPage(1);
      setRefreshKey((key) => key + 1);
      setNewSaleOpen(false);
      toast.success("Sale added");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not add the sale.");
    }
  };

  return (
    <AppLayout
      title="Sales"
      subtitle="Track your shop transactions"
      search={search}
      onSearchChange={(value) => {
        setSearch(value);
        setPage(1);
      }}
    >
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">A clear view of every checkout.</p>
          <h2 className="mt-1 font-display text-xl font-bold">Sales history</h2>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-4">
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Filtered revenue</p>
            <p className="mt-1 font-display text-lg font-bold tabular-nums">
              {total.toLocaleString("en-US")}{" "}
              <span className="text-sm font-medium text-muted-foreground">{currency}</span>
            </p>
          </div>
          <Button onClick={() => setNewSaleOpen(true)}>
            <Plus className="size-4" /> New sale
          </Button>
        </div>
      </div>
      <section className="border border-border bg-card" aria-label="Sales history">
        <div className="flex flex-col gap-3 border-b border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <p className="font-display text-sm font-semibold">All transactions</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {salesPage?.total ?? 0} sales recorded
            </p>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <label className="grid gap-1 text-[11px] font-medium text-muted-foreground">
              <span>From</span>
              <div className="relative">
                <CalendarDays className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2" />
                <Input
                  aria-label="From date"
                  type="date"
                  value={fromDate}
                  max={toDate || undefined}
                  onChange={(event) => {
                    setFromDate(event.target.value);
                    setPage(1);
                  }}
                  className="h-9 w-[145px] pl-8 text-xs"
                />
              </div>
            </label>
            <label className="grid gap-1 text-[11px] font-medium text-muted-foreground">
              <span>To</span>
              <div className="relative">
                <CalendarDays className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2" />
                <Input
                  aria-label="To date"
                  type="date"
                  value={toDate}
                  min={fromDate || undefined}
                  onChange={(event) => {
                    setToDate(event.target.value);
                    setPage(1);
                  }}
                  className="h-9 w-[145px] pl-8 text-xs"
                />
              </div>
            </label>
            {(fromDate || toDate) && (
              <Button
                variant="ghost"
                size="icon"
                aria-label="Clear date filter"
                title="Clear date filter"
                className="mb-0.5"
                onClick={() => {
                  setFromDate("");
                  setToDate("");
                  setPage(1);
                }}
              >
                <RotateCcw className="size-4" />
              </Button>
            )}
          </div>
        </div>
        {salesLoading ? (
          <p className="px-5 py-10 text-center text-sm text-muted-foreground">Loading sales...</p>
        ) : (
          <SalesTable sales={filteredSales} showCustomer />
        )}
        <div className="flex items-center justify-between border-t border-border px-4 py-3 sm:px-5">
          <p className="text-xs text-muted-foreground">
            Page {salesPage?.currentPage ?? 1} of {salesPage?.lastPage ?? 1}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={salesLoading || page <= 1}
              onClick={() => setPage((current) => current - 1)}
            >
              <ChevronLeft className="size-4" /> Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={salesLoading || page >= (salesPage?.lastPage ?? 1)}
              onClick={() => setPage((current) => current + 1)}
            >
              Next <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      </section>
      <p className="mt-3 text-xs text-muted-foreground">
        {fromDate || toDate
          ? `Filtered ${fromDate ? format(parseISO(fromDate), "MMM d, yyyy") : "all time"} – ${toDate ? format(parseISO(toDate), "MMM d, yyyy") : "today"}`
          : "Showing all recorded sales"}
      </p>
      <NewSaleDialog
        open={newSaleOpen}
        onOpenChange={setNewSaleOpen}
        products={products}
        currency={currency}
        onSave={saveSale}
      />
    </AppLayout>
  );
}
