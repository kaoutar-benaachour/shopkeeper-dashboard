import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDownRight,
  Boxes,
  ChartNoAxesCombined,
  CircleDollarSign,
  PackageOpen,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { format, startOfWeek } from "date-fns";

import { AppLayout } from "@/components/shop/AppLayout";
import { SalesTable } from "@/components/shop/SalesTable";
import { useShopData } from "@/components/shop/ShopDataProvider";
import { StatCard } from "@/components/shop/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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

function DashboardPage() {
  const [search, setSearch] = useState("");
  const { sales, salesChartData, dashboardData, shopSettings, profile } = useShopData();

  // Read the saved preferences, with defaults while they load.
  const currency = shopSettings?.currency ?? "MAD";
  const firstName = profile?.name?.trim().split(/\s+/)[0] ?? "there";

  const today = new Date();
  const hour = today.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const todaySales = dashboardData?.salesToday ?? 0;
  const productsInStock = dashboardData?.productsInStock ?? 0;
  const lowStockCount = dashboardData?.lowStockCount ?? 0;

  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const thisWeekSalesCount = dashboardData?.ordersThisWeek ?? 0;

  const recentSales = sales.filter((sale) =>
    `${sale.productName} ${sale.customer}`.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <AppLayout
      title="Dashboard"
      subtitle="Your shop at a glance"
      search={search}
      onSearchChange={setSearch}
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">{format(today, "EEEE, MMMM d, yyyy")}</p>
          <h2 className="mt-1 font-display text-2xl font-bold">
            {greeting}, {firstName}
          </h2>
        </div>
        {profile?.is_demo && <p className="text-xs text-muted-foreground">Sample demo data</p>}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 xl:gap-4">
        <StatCard
          label="Total sales today"
          value={`${todaySales.toLocaleString("en-US")} ${currency}`}
          detail="Revenue recorded from today's sales"
          icon={CircleDollarSign}
          tone="blue"
        />
        <StatCard
          label="Products in stock"
          value={String(productsInStock)}
          detail="Products with available stock"
          icon={Boxes}
          tone="green"
        />
        <StatCard
          label="Low-stock items"
          value={String(lowStockCount)}
          detail="Reorder soon to avoid a sellout"
          icon={PackageOpen}
          tone="amber"
        />
        <StatCard
          label="Orders this week"
          value={String(thisWeekSalesCount)}
          detail={`Since ${format(weekStart, "MMMM d")}`}
          icon={ChartNoAxesCombined}
          tone="violet"
        />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)]">
        <Card className="overflow-hidden rounded-md border-border shadow-none">
          <CardHeader className="px-5 pb-1 pt-5 sm:px-6">
            <div>
              <CardTitle className="font-display text-base">Sales overview</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">Daily revenue · last 30 days</p>
            </div>
          </CardHeader>
          <CardContent className="px-2 pb-4 pt-4 sm:px-4">
            <div className="h-[270px] w-full sm:h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={salesChartData}
                  margin={{ top: 8, right: 16, bottom: 0, left: -12 }}
                >
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 5" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    interval={4}
                  />
                  <YAxis
                    tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value: number) => `${value / 1000}k`}
                  />
                  <Tooltip
                    formatter={(value) => [
                      `${Number(value).toLocaleString("en-US")} ${currency}`,
                      "Sales",
                    ]}
                    contentStyle={{
                      background: "var(--popover)",
                      border: "1px solid var(--border)",
                      borderRadius: "6px",
                      color: "var(--popover-foreground)",
                    }}
                    labelStyle={{ color: "var(--muted-foreground)" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="sales"
                    stroke="var(--primary)"
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{
                      r: 5,
                      fill: "var(--primary)",
                      stroke: "var(--background)",
                      strokeWidth: 2,
                    }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden rounded-md border-border shadow-none">
          <CardHeader className="px-5 pb-1 pt-5 sm:px-6">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="font-display text-base">Latest sales</CardTitle>
                <p className="mt-1 text-xs text-muted-foreground">Your most recent transactions</p>
              </div>
              <ArrowDownRight className="size-4 text-muted-foreground" aria-hidden="true" />
            </div>
          </CardHeader>
          <CardContent className="px-0 pb-2 pt-3">
            <SalesTable sales={recentSales} />
          </CardContent>
        </Card>
      </div>

      <div className="mt-5 flex items-center gap-2 text-xs text-muted-foreground">
        <span className="size-1.5 rounded-full bg-primary" />
        Sales trend is based on recorded shop transactions.
      </div>
    </AppLayout>
  );
}
