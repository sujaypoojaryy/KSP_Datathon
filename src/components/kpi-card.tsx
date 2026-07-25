import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import type { ReactNode } from "react";

export function KpiCard({
  label, value, delta, trend = "flat", hint, icon, accent = "primary",
}: {
  label: string; value: string | number; delta?: string;
  trend?: "up" | "down" | "flat"; hint?: string; icon?: ReactNode;
  accent?: "primary" | "sev-high" | "sev-critical" | "chart-2" | "chart-3";
}) {
  const trendIcon = trend === "up" ? <ArrowUpRight className="h-3.5 w-3.5" /> : trend === "down" ? <ArrowDownRight className="h-3.5 w-3.5" /> : <Minus className="h-3.5 w-3.5" />;
  const trendColor = trend === "up" ? "text-sev-high" : trend === "down" ? "text-sev-low" : "text-muted-foreground";
  const accentColor = `text-${accent}`;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="relative overflow-hidden rounded-lg border border-border/60 bg-card/60 p-4 backdrop-blur"
    >
      <div className="flex items-start justify-between">
        <div className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">{label}</div>
        {icon && <div className={cn("opacity-70", accentColor)}>{icon}</div>}
      </div>
      <div className="mt-2 flex items-end gap-2">
        <div className="text-3xl font-semibold tracking-tight">{value}</div>
        {delta && (
          <div className={cn("mb-1 flex items-center gap-0.5 text-xs", trendColor)}>
            {trendIcon}
            <span className="mono">{delta}</span>
          </div>
        )}
      </div>
      {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
      <div className={cn("absolute inset-x-0 bottom-0 h-0.5", {
        "bg-primary/50": accent === "primary",
        "bg-sev-high/50": accent === "sev-high",
        "bg-sev-critical/60": accent === "sev-critical",
        "bg-chart-2/50": accent === "chart-2",
        "bg-chart-3/50": accent === "chart-3",
      })} />
    </motion.div>
  );
}