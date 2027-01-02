import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { format, startOfWeek } from "date-fns";
import { ArrowRight, Plus } from "lucide-react";
import { toast } from "sonner";

import { AppLayout } from "@/components/shop/AppLayout";
import { NewSaleDialog } from "@/components/shop/NewSaleDialog";
import { RevenueChart } from "@/components/shop/RevenueChart";
import { SalesTable } from "@/components/shop/SalesTable";
import { useShopData } from "@/components/shop/ShopDataProvider";
import { StockBadge } from "@/components/shop/StockBadge";
import { ProductTile } from "@/components/shop/Zellige";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getInventoryStatus } from "@/lib/inventory";
import type { NewSaleFormValues } from "@/lib/sales-validation";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard | Atelier Shop Manager" },
      {
        name: "description",
        content: "Today's sales, inventory health, and recent shop transactions at a glance.",
      },
      { property: "og:title", content: "Dashboard | Atelier Shop Manager" },
      {
        property: "og:description",
        content: "Today's sales, inventory health, and recent shop transactions at a glance.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DashboardPage,
});

function Figure({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 px-5 py-3.5 sm:block sm:px-6 sm:py-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="row-span-2 font-display text-2xl font-bold tracking-tight sm:mt-1">{value}</dd>
      <dd className="mt-0.5 text-[13px] text-muted-foreground">{detail}</dd>
    </div>
  );
}

function DashboardPage() {
  const [newSaleOpen, setNewSaleOpen] = useState(false);
  const {
    products,
    sales,
    salesChartData,
    dashboardData,
    shopSettings,
    profile,
    loading,
    addSale,
  } = useShopData();

  // Read the saved preferences, with defaults while they load.
  const currency = shopSettings?.currency ?? "MAD";
  const lowStockThreshold = Number(shopSettings?.low_stock_threshold ?? 5);
  const firstName = profile?.name?.trim().split(/\s+/)[0];
  const money = (amount: number) => `${amount.toLocaleString("en-US")} ${currency}`;

  const today = new Date();
  const hour = today.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });

  const monthRevenue = salesChartData.reduce((sum, day) => sum + day.sales, 0);
  const yesterdaySales = salesChartData.at(-2)?.sales ?? 0;
  const toRestock = products
    .filter((product) => getInventoryStatus(product.stock, lowStockThreshold) !== "In stock")
    .sort((a, b) => a.stock - b.stock);

  const saveSale = async (values: NewSaleFormValues) => {
    try {
      await addSale(values.productId, values.quantity, values.customerName);
      setNewSaleOpen(false);
      toast.success("Sale added");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not add the sale.");
    }
  };

  return (
    <AppLayout
      title={firstName ? `${greeting}, ${firstName}` : greeting}
      subtitle={format(today, "EEEE, MMMM d")}
      actions={
        <Button size="lg" onClick={() => setNewSaleOpen(true)} disabled={loading}>
          <Plus /> New sale
        </Button>
      }
    >
      {loading ? (
        <div
          className="grid gap-5 xl:grid-cols-[minmax(0,1.9fr)_minmax(320px,1fr)]"
          aria-busy="true"
          aria-label="Loading dashboard"
        >
          <Skeleton className="h-[500px] rounded-2xl" />
          <Skeleton className="h-[500px] rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl xl:col-span-2" />
        </div>
      ) : (
        <div className="grid gap-5 duration-300 animate-in fade-in motion-reduce:animate-none xl:grid-cols-[minmax(0,1.9fr)_minmax(320px,1fr)]">
          <section
            className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card"
            aria-labelledby="revenue-heading"
          >
            <div className="px-5 pt-5 sm:px-6 sm:pt-6">
              <h2 id="revenue-heading" className="font-sans text-sm text-muted-foreground">
                Revenue, last 30 days
              </h2>
              <p className="mt-1 font-display text-4xl font-bold tracking-tight sm:text-5xl">
                {monthRevenue.toLocaleString("en-US")}{" "}
                <span className="text-xl font-semibold text-muted-foreground">{currency}</span>
              </p>
            </div>
            <div className="h-[250px] px-2 pb-4 pt-5 sm:px-4">
              <RevenueChart data={salesChartData} currency={currency} />
            </div>
            <dl className="mt-auto grid divide-y divide-border border-t border-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <Figure
                label="Sales today"
                value={money(dashboardData?.salesToday ?? 0)}
                detail={`${money(yesterdaySales)} yesterday`}
              />
              <Figure
                label="Orders this week"
                value={String(dashboardData?.ordersThisWeek ?? 0)}
                detail={`Since ${format(weekStart, "EEEE, MMMM d")}`}
              />
              <Figure
                label="Products in stock"
                value={String(dashboardData?.productsInStock ?? 0)}
                detail={`${dashboardData?.lowStockCount ?? 0} running low`}
              />
            </dl>
          </section>

          <section
            className="flex min-w-0 flex-col rounded-2xl border border-border bg-card"
            aria-labelledby="restock-heading"
          >
            <div className="px-5 pt-5 sm:pt-6">
              <h2 id="restock-heading" className="text-xl font-bold">
                Time to restock
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {toRestock.length === 0
                  ? `Every product has more than ${lowStockThreshold} left.`
                  : `Products with ${lowStockThreshold} or fewer left.`}
              </p>
            </div>
            <ul className="mt-3 flex-1 divide-y divide-border px-5">
              {toRestock.slice(0, 5).map((product) => (
                <li key={product.id} className="flex items-center gap-3 py-3">
                  <ProductTile name={product.name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{product.name}</p>
                    <p className="text-[13px] text-muted-foreground">
                      {product.stock > 0 ? `${product.stock} left` : "None left"}
                    </p>
                  </div>
                  <StockBadge stock={product.stock} threshold={lowStockThreshold} />
                </li>
              ))}
            </ul>
            <div className="p-3">
              <Button asChild variant="ghost" className="w-full justify-between px-2 text-primary">
                <Link to="/products">
                  View all products <ArrowRight />
                </Link>
              </Button>
            </div>
          </section>

          <section
            className="min-w-0 overflow-hidden rounded-2xl border border-border bg-card xl:col-span-2"
            aria-labelledby="latest-heading"
          >
            <div className="flex items-center justify-between gap-3 px-5 pb-2 pt-5">
              <h2 id="latest-heading" className="text-xl font-bold">
                Latest sales
              </h2>
              <Button asChild variant="ghost" size="sm" className="text-sm text-primary">
                <Link to="/sales">
                  View all sales <ArrowRight />
                </Link>
              </Button>
            </div>
            <SalesTable
              sales={sales}
              showCustomer
              emptyMessage="No sales yet. Add your first one with New sale."
            />
          </section>
        </div>
      )}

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
