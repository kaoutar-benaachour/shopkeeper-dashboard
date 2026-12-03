import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDownRight, ArrowUpRight, Boxes, ChartNoAxesCombined, CircleDollarSign, PackageOpen } from "lucide-react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { AppLayout } from "@/components/shop/AppLayout";
import { SalesTable } from "@/components/shop/SalesTable";
import { useShopData } from "@/components/shop/ShopDataProvider";
import { StatCard } from "@/components/shop/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { salesChartData } from "@/data/shop-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard | Atelier Shop Manager" },
      { name: "description", content: "Today's sales, inventory health, and recent shop transactions at a glance." },
      { property: "og:title", content: "Dashboard | Atelier Shop Manager" },
      { property: "og:description", content: "Today's sales, inventory health, and recent shop transactions at a glance." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const [search, setSearch] = useState("");
  const { products, sales } = useShopData();
  const today = new Date();
  const todaySalesList = sales.filter((sale) => new Date(sale.date).toDateString() === today.toDateString());
  const todaySales = todaySalesList.reduce((total, sale) => total + sale.total, 0);
  const totalStock = products.reduce((total, product) => total + product.stock, 0);
  const lowStockCount = products.filter((product) => product.stock > 0 && product.stock <= 5).length;
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - 6);
  weekStart.setHours(0, 0, 0, 0);
  const thisWeekSalesCount = sales.filter((sale) => new Date(sale.date) >= weekStart && new Date(sale.date) <= today).length;
  const recentSales = sales
    .filter((sale) => `${sale.productName} ${sale.customer}`.toLowerCase().includes(search.toLowerCase()))
    .slice(0, 5);

  return (
    <AppLayout title="Dashboard" subtitle="Your shop at a glance" search={search} onSearchChange={setSearch}>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-sm text-muted-foreground">Monday, November 9, 2026</p><h2 className="mt-1 font-display text-2xl font-bold">Good afternoon, Salma</h2></div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground"><span className="size-2 rounded-full bg-success" /> Store open</div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 xl:gap-4">
        <StatCard label="Total sales today" value={`${todaySales.toLocaleString("en-US")} MAD`} detail={`${todaySalesList.length} transactions recorded today`} icon={CircleDollarSign} tone="blue" />
        <StatCard label="Products in stock" value={String(totalStock)} detail={`Across ${products.length} active products`} icon={Boxes} tone="green" />
        <StatCard label="Low-stock items" value={String(lowStockCount)} detail="Reorder soon to avoid a sellout" icon={PackageOpen} tone="amber" />
        <StatCard label="Orders this week" value={String(thisWeekSalesCount)} detail="Since Tuesday, November 3" icon={ChartNoAxesCombined} tone="violet" />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)]">
        <Card className="overflow-hidden rounded-md border-border shadow-none">
          <CardHeader className="flex flex-row items-start justify-between gap-3 px-5 pb-1 pt-5 sm:px-6">
            <div><CardTitle className="font-display text-base">Sales overview</CardTitle><p className="mt-1 text-xs text-muted-foreground">Daily revenue · last 30 days</p></div>
            <span className="inline-flex items-center gap-1.5 rounded-sm bg-success-soft px-2 py-1 text-xs font-semibold text-success"><ArrowUpRight className="size-3.5" /> 18.6%</span>
          </CardHeader>
          <CardContent className="px-2 pb-4 pt-4 sm:px-4">
            <div className="h-[270px] w-full sm:h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={salesChartData} margin={{ top: 8, right: 16, bottom: 0, left: -12 }}>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 5" vertical={false} />
                  <XAxis dataKey="date" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} tickLine={false} axisLine={false} interval={4} />
                  <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(value: number) => `${value / 1000}k`} />
                  <Tooltip formatter={(value) => [`${Number(value).toLocaleString("en-US")} MAD`, "Sales"]} contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: "6px", color: "var(--popover-foreground)" }} labelStyle={{ color: "var(--muted-foreground)" }} />
                  <Line type="monotone" dataKey="sales" stroke="var(--primary)" strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: "var(--primary)", stroke: "var(--background)", strokeWidth: 2 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden rounded-md border-border shadow-none">
          <CardHeader className="px-5 pb-1 pt-5 sm:px-6"><div className="flex items-center justify-between"><div><CardTitle className="font-display text-base">Latest sales</CardTitle><p className="mt-1 text-xs text-muted-foreground">Your most recent transactions</p></div><ArrowDownRight className="size-4 text-muted-foreground" aria-hidden="true" /></div></CardHeader>
          <CardContent className="px-0 pb-2 pt-3"><SalesTable sales={recentSales} /></CardContent>
        </Card>
      </div>
      <div className="mt-5 flex items-center gap-2 text-xs text-muted-foreground"><span className="size-1.5 rounded-full bg-primary" /> Sales trend is based on recorded shop transactions.</div>
    </AppLayout>
  );
}
