import { cn } from "@/lib/utils";

export type Severity = "Low" | "Medium" | "High" | "Critical";

const styles: Record<Severity, string> = {
  Low: "bg-sev-low/15 text-sev-low border-sev-low/30",
  Medium: "bg-sev-med/15 text-sev-med border-sev-med/30",
  High: "bg-sev-high/15 text-sev-high border-sev-high/30",
  Critical: "bg-sev-critical/15 text-sev-critical border-sev-critical/40",
};

export function SeverityBadge({ level, className, children }: { level: Severity; className?: string; children?: React.ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider", styles[level], className)}>
      <span className={cn("h-1.5 w-1.5 rounded-full pulse-dot", {
        "bg-sev-low": level === "Low",
        "bg-sev-med": level === "Medium",
        "bg-sev-high": level === "High",
        "bg-sev-critical": level === "Critical",
      })} />
      {children ?? level}
    </span>
  );
}