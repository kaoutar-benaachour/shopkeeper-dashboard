import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { format, subDays } from "date-fns";
import { ChevronLeft, ChevronRight, Plus, Search } from "lucide-react";
import { toast } from "sonner";

import { AppLayout } from "@/components/shop/AppLayout";
import { NewSaleDialog } from "@/components/shop/NewSaleDialog";
import { useShopData } from "@/components/shop/ShopDataProvider";
import { SalesTable } from "@/components/shop/SalesTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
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

const datePresets = [
  { label: "All time", days: null },
  { label: "Today", days: 1 },
  { label: "7 days", days: 7 },
  { label: "30 days", days: 30 },
] as const;

function SalesPage() {
  const { products, addSale, shopSettings } = useShopData();
  const currency = shopSettings?.currency ?? "MAD";
  const [search, setSearch] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [newSaleOpen, setNewSaleOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [salesPage, setSalesPage] = useState<SalesPage | null>(null);
  const [salesLoading, setSalesLoading] = useState(true);

  // Wait for a pause in typing before asking the server for matching sales.
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setSearchTerm(search.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    setSalesLoading(true);
    fetchSales({
      page,
      ...(fromDate ? { from: fromDate } : {}),
      ...(toDate ? { to: toDate } : {}),
      ...(searchTerm ? { search: searchTerm } : {}),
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
  }, [fromDate, toDate, searchTerm, page, refreshKey]);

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

  const today = format(new Date(), "yyyy-MM-dd");
  const presetStart = (days: number | null) =>
    days === null ? "" : format(subDays(new Date(), days - 1), "yyyy-MM-dd");
  const setDates = (from: string, to: string) => {
    setFromDate(from);
    setToDate(to);
    setPage(1);
  };

  return (
    <AppLayout
      title="Sales"
      subtitle="Every checkout, searchable by product or customer"
      actions={
        <Button size="lg" onClick={() => setNewSaleOpen(true)}>
          <Plus /> New sale
        </Button>
      }
    >
      <section
        className="overflow-hidden rounded-2xl border border-border bg-card"
        aria-label="Sales history"
      >
        <dl className="grid grid-cols-2 divide-x divide-border border-b border-border">
          <div className="px-5 py-4">
            <dt className="text-sm text-muted-foreground">Revenue</dt>
            <dd className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              {total.toLocaleString("en-US")}{" "}
              <span className="text-base font-semibold text-muted-foreground">{currency}</span>
            </dd>
          </div>
          <div className="px-5 py-4">
            <dt className="text-sm text-muted-foreground">Sales</dt>
            <dd className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              {(salesPage?.total ?? 0).toLocaleString("en-US")}
            </dd>
          </div>
        </dl>
        <div className="flex flex-col gap-3 border-b border-border p-3 sm:p-4 xl:flex-row xl:items-center">
          <div className="relative w-full xl:mr-auto xl:w-[300px]">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Search sales"
              placeholder="Search by product or customer"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-10 pl-9"
            />
          </div>
          <div className="flex gap-1 overflow-x-auto" role="group" aria-label="Date range">
            {datePresets.map(({ label, days }) => {
              const from = presetStart(days);
              const to = days === null ? "" : today;
              const active = fromDate === from && toDate === to;
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDates(from, to)}
                  className={`h-9 cursor-pointer whitespace-nowrap rounded-lg px-3 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${active ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:text-foreground"}`}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Input
              aria-label="From date"
              type="date"
              value={fromDate}
              max={toDate || undefined}
              onChange={(event) => setDates(event.target.value, toDate)}
              className="h-10 min-w-0 flex-1 px-2 sm:px-3 xl:w-[150px]"
            />
            to
            <Input
              aria-label="To date"
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onChange={(event) => setDates(fromDate, event.target.value)}
              className="h-10 min-w-0 flex-1 px-2 sm:px-3 xl:w-[150px]"
            />
          </div>
        </div>
        {salesLoading && !salesPage ? (
          <div className="space-y-3 p-5" aria-busy="true" aria-label="Loading sales">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-10" />
            ))}
          </div>
        ) : (
          <div
            className={`transition-opacity ${salesLoading ? "opacity-50" : ""}`}
            aria-busy={salesLoading}
          >
            <SalesTable sales={filteredSales} showCustomer />
          </div>
        )}
        <div className="flex items-center justify-between border-t border-border px-4 py-3 sm:px-5">
          <p className="text-sm text-muted-foreground">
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
