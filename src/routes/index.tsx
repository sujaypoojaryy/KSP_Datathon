import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Activity, AlertTriangle, Brain, ChevronRight, FileText, Flame, Gauge, ShieldAlert, TrendingUp, Users } from "lucide-react";
import { useMemo } from "react";
import { EChart } from "@/components/echart";
import { KpiCard } from "@/components/kpi-card";
import { SeverityBadge } from "@/components/severity-badge";
import { EARLY_ALERTS, districtRiskSeries } from "@/mock/alerts";
import { INSIGHTS } from "@/mock/insights";
import { MONTHLY_TREND, LIVE_INCIDENT_STREAM, HOTSPOT_RANK, PREDICTION_ACCURACY } from "@/mock/predictions";
import { CASES } from "@/mock/cases";
import { FIRS } from "@/mock/firs";
import { timeAgo } from "@/lib/format";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CrimeMind AI" },
      { name: "description", content: "Real-time crime intelligence dashboard: Digital Twin of Karnataka, Early Warning Center, and AI insights." },
      { property: "og:title", content: "CrimeMind AI" },
      { property: "og:description", content: "Real-time crime intelligence dashboard: Digital Twin of Karnataka, Early Warning Center, and AI insights." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const openCases = CASES.filter((c) => c.status !== "Closed").length;
  const critical = CASES.filter((c) => c.priority === "Critical").length;
  const trend = MONTHLY_TREND;
  const risk = districtRiskSeries();

  const trendOption = useMemo(() => ({
    grid: { top: 20, right: 16, bottom: 28, left: 40 },
    tooltip: { trigger: "axis" },
    legend: { top: 0, right: 0, itemGap: 14, itemWidth: 8, itemHeight: 8, textStyle: { color: "#8a90a2", fontSize: 11 } },
    xAxis: { type: "category", boundaryGap: false, data: trend.map((m: any) => m.month) },
    yAxis: { type: "value" },
    series: [
      { name: "Cybercrime", type: "line", smooth: true, showSymbol: false, lineStyle: { width: 2, color: "#7c9cff" },
        areaStyle: { color: { type: "linear", x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [{ offset: 0, color: "rgba(124,156,255,0.55)" }, { offset: 1, color: "rgba(124,156,255,0)" }] } },
        data: trend.map((m: any) => m.Cybercrime) },
      { name: "Theft", type: "line", smooth: true, showSymbol: false, lineStyle: { width: 2, color: "#8be0c4" },
        areaStyle: { color: { type: "linear", x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [{ offset: 0, color: "rgba(139,224,196,0.4)" }, { offset: 1, color: "rgba(139,224,196,0)" }] } },
        data: trend.map((m: any) => m.Theft) },
      { name: "Fraud", type: "line", smooth: true, showSymbol: false, lineStyle: { width: 1.6, color: "#ffb86b" },
        data: trend.map((m: any) => m.Fraud) },
    ],
  }), [trend]);

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">Command Dashboard</div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Karnataka State — Live Crime Intelligence</h1>
        </div>
        <div className="flex items-center gap-2 rounded-md border border-border/60 bg-card/60 px-3 py-2 text-xs">
          <Gauge className="h-3.5 w-3.5 text-primary" />
          <span className="text-muted-foreground">Prediction Accuracy</span>
          <span className="mono text-foreground">{PREDICTION_ACCURACY.current}%</span>
          <span className="text-sev-low">▲ 2.1</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <KpiCard label="Active FIRs" value={FIRS.length.toLocaleString()} delta="+42 this week" trend="up" icon={<FileText className="h-4 w-4" />} accent="primary" hint="Across 31 districts" />
        <KpiCard label="Open Investigations" value={openCases} delta="+3 today" trend="up" icon={<Activity className="h-4 w-4" />} accent="chart-2" hint="Assigned to 47 officers" />
        <KpiCard label="Critical Priority" value={critical} delta="+1 24h" trend="up" icon={<ShieldAlert className="h-4 w-4" />} accent="sev-critical" hint="Requires SP review" />
        <KpiCard label="Persons of Interest" value={128} delta="-4 WoW" trend="down" icon={<Users className="h-4 w-4" />} accent="chart-3" hint="Under active watch" />
      </div>

      {/* Digital Twin strip */}
      <div className="rounded-lg border border-border/60 bg-card/50 p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">Digital Twin · Live Incident Stream</div>
            <div className="mt-0.5 text-sm text-foreground/80">Every FIR flowing through CCTNS in the last hour.</div>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-sev-low pulse-dot" />
            <span className="mono text-muted-foreground">STREAMING · 1s tick</span>
          </div>
        </div>
        <div className="mt-3 grid gap-2 md:grid-cols-7">
          {LIVE_INCIDENT_STREAM.map((i, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="relative overflow-hidden rounded-md border border-border/60 bg-background/60 p-2 scanline"
            >
              <div className="mono text-[10px] uppercase tracking-widest text-muted-foreground">{i.at}</div>
              <div className="mt-1 truncate text-xs font-medium">{i.type}</div>
              <div className="truncate text-[11px] text-muted-foreground">{i.district}</div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Early Warning Center */}
        <div className="lg:col-span-2 rounded-lg border border-border/60 bg-card/50">
          <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-sev-high" />
              <div className="text-sm font-semibold">Early Warning Center</div>
              <span className="rounded bg-sev-high/15 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-widest text-sev-high">
                {EARLY_ALERTS.length} active
              </span>
            </div>
            <Link to="/analytics" className="text-xs text-muted-foreground hover:text-foreground">View trends →</Link>
          </div>
          <div className="divide-y divide-border/60">
            {EARLY_ALERTS.map((a) => (
              <div key={a.id} className="grid gap-3 px-4 py-3 md:grid-cols-[1fr_auto]">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <SeverityBadge level={a.severity} />
                    <div className="mono text-[10px] uppercase tracking-widest text-muted-foreground">{a.kind}</div>
                    <div className="text-[10px] text-muted-foreground">{timeAgo(a.detectedAt)} · {a.districtName}</div>
                  </div>
                  <div className="mt-1 truncate text-sm font-medium">{a.title}</div>
                  <div className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{a.description}</div>
                  <div className="mt-1.5 text-[11px] text-primary/90">▸ {a.recommendedAction}</div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Confidence</div>
                    <div className="mono text-sm">{Math.round(a.confidence * 100)}%</div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Insights */}
        <div className="rounded-lg border border-border/60 bg-card/50">
          <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
            <div className="flex items-center gap-2">
              <Brain className="h-4 w-4 text-chart-5" />
              <div className="text-sm font-semibold">AI Insight Feed</div>
            </div>
            <Link to="/assistant" className="text-xs text-muted-foreground hover:text-foreground">Ask assistant →</Link>
          </div>
          <div className="divide-y divide-border/60">
            {INSIGHTS.map((i) => (
              <div key={i.id} className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-widest text-primary">
                    {i.agent}
                  </span>
                  <span className="mono text-[10px] text-muted-foreground">{Math.round(i.confidence * 100)}% conf</span>
                </div>
                <div className="mt-1 text-sm font-medium">{i.title}</div>
                <div className="mt-0.5 text-xs text-muted-foreground">{i.observation}</div>
                <Link to={i.action.route} className="mt-1 inline-block text-[11px] text-primary hover:underline">
                  {i.action.label} →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-lg border border-border/60 bg-card/50 p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-chart-2" />
              <div className="text-sm font-semibold">12-Month Crime Trend</div>
            </div>
            <Link to="/analytics" className="text-xs text-muted-foreground hover:text-foreground">Open Analytics →</Link>
          </div>
          <EChart option={trendOption} height={256} />
        </div>

        <div className="rounded-lg border border-border/60 bg-card/50">
          <div className="border-b border-border/60 px-4 py-3">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-sev-high" />
              <div className="text-sm font-semibold">Top Hotspots</div>
            </div>
          </div>
          <div className="divide-y divide-border/60">
            {HOTSPOT_RANK.map((h) => (
              <div key={h.rank} className="flex items-center gap-3 px-4 py-2.5">
                <div className="mono w-5 text-xs text-muted-foreground">#{h.rank}</div>
                <div className="min-w-0 flex-1 truncate text-sm">{h.name}</div>
                <div className={h.trend === "up" ? "text-sev-high" : h.trend === "down" ? "text-sev-low" : "text-muted-foreground"}>
                  <span className="mono text-xs">{h.change}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="border-t border-border/60 px-4 py-3">
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">District Risk Index</div>
            <div className="mt-2 space-y-1.5">
              {risk.map((r) => (
                <div key={r.district} className="flex items-center gap-2">
                  <div className="w-16 truncate text-xs">{r.district}</div>
                  <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-background/60">
                    <div className="h-full rounded-full bg-gradient-to-r from-primary via-sev-med to-sev-critical" style={{ width: `${r.value}%` }} />
                  </div>
                  <div className="mono w-8 text-right text-[11px] text-muted-foreground">{r.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}