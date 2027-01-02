import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type RevenueChartProps = {
  data: { date: string; sales: number }[];
  currency: string;
};

const axisTick = { fill: "var(--muted-foreground)", fontSize: 12 };
const compact = new Intl.NumberFormat("en-US", { notation: "compact" });

export function RevenueChart({ data, currency }: RevenueChartProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -8 }}>
        <CartesianGrid stroke="var(--border)" vertical={false} />
        <XAxis
          dataKey="date"
          tick={axisTick}
          tickLine={false}
          axisLine={false}
          minTickGap={36}
          tickMargin={10}
        />
        <YAxis
          tick={axisTick}
          tickLine={false}
          axisLine={false}
          width={48}
          tickCount={4}
          tickFormatter={(value: number) => compact.format(value)}
        />
        <Tooltip
          cursor={{ stroke: "var(--muted-foreground)", strokeWidth: 1 }}
          content={({ active, payload, label }) =>
            active && payload?.length ? (
              <div className="rounded-lg border border-border bg-popover px-3 py-2 text-popover-foreground shadow-md">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="font-semibold tabular-nums">
                  {Number(payload[0]?.value).toLocaleString("en-US")} {currency}
                </p>
              </div>
            ) : null
          }
        />
        <Area
          type="linear"
          dataKey="sales"
          stroke="var(--chart-1)"
          strokeWidth={2}
          strokeLinejoin="round"
          fill="var(--chart-1)"
          fillOpacity={0.12}
          isAnimationActive={false}
          activeDot={{ r: 5, fill: "var(--chart-1)", stroke: "var(--card)", strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
