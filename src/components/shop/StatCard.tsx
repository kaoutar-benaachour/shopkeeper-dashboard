import type { LucideIcon } from "lucide-react";

type StatCardProps = {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  tone: "blue" | "green" | "amber" | "violet";
};

const iconTone = {
  blue: "bg-info-soft text-primary",
  green: "bg-success-soft text-success",
  amber: "bg-warning-soft text-warning",
  violet: "bg-accent text-accent-foreground",
};

export function StatCard({ label, value, detail, icon: Icon, tone }: StatCardProps) {
  return (
    <section className="min-w-0 border border-border bg-card p-4 sm:p-5" aria-label={label}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-3 truncate font-display text-2xl font-bold tabular-nums sm:text-[1.8rem]">
            {value}
          </p>
        </div>
        <span className={`grid size-10 shrink-0 place-items-center rounded-md ${iconTone[tone]}`}>
          <Icon className="size-[18px]" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">{detail}</p>
    </section>
  );
}
