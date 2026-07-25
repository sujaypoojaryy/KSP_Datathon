import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { EChart } from "@/components/echart";
import { MONTHLY_TREND, OFFICER_WORKLOAD, PREDICTION_ACCURACY } from "@/mock/predictions";
import { FIRS, CATEGORIES } from "@/mock/firs";
import { DISTRICTS } from "@/mock/districts";
import { KpiCard } from "@/components/kpi-card";
import { BarChart3, Sigma, Timer, TrendingUp } from "lucide-react";

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Crime Analytics · CrimeMind AI" },
      { name: "description", content: "District, category and temporal analysis across all Karnataka FIRs." },
      { property: "og:title", content: "Crime Analytics · CrimeMind AI" },
      { property: "og:description", content: "District, category and temporal analytics." },
    ],
  }),
  component: AnalyticsPage,
});

const CAT_COLORS = ["#7c9cff", "#8be0c4", "#ffb86b", "#ff8080", "#c78bff", "#66d9e8", "#ffd166", "#ff6b9d", "#a0e878", "#ff5252"];

function AnalyticsPage() {
  const byCategory = useMemo(
    () => CATEGORIES.map((c, i) => ({ name: c, value: FIRS.filter((f) => f.category === c).length, itemStyle: { color: CAT_COLORS[i % CAT_COLORS.length] } })),
    []
  );
  const byDistrict = useMemo(
    () => DISTRICTS.slice(0, 12).map((d) => ({ name: d.name.split(" ")[0], value: FIRS.filter((f) => f.districtId === d.id).length })),
    []
  );

  const trendOption = useMemo(() => ({
    grid: { top: 24, right: 16, bottom: 28, left: 40 },
    tooltip: { trigger: "axis", axisPointer: { type: "line", lineStyle: { color: "rgba(124,156,255,0.4)" } } },
    legend: { top: 0, right: 0, itemGap: 14, itemWidth: 8, itemHeight: 8, textStyle: { color: "#8a90a2", fontSize: 11 } },
    xAxis: { type: "category", boundaryGap: false, data: MONTHLY_TREND.map((m: any) => m.month) },
    yAxis: { type: "value" },
    series: ["Cybercrime", "Theft", "Fraud", "Burglary", "Assault"].map((k) => ({
      name: k, type: "line", smooth: true, symbol: "none", showSymbol: false,
      lineStyle: { width: 1.8 },
      emphasis: { focus: "series" },
      data: MONTHLY_TREND.map((m: any) => m[k]),
    })),
  }), []);

  const donutOption = useMemo(() => ({
    tooltip: { trigger: "item", formatter: "{b}<br/>{c} FIRs ({d}%)" },
    series: [{
      type: "pie", radius: ["55%", "82%"], center: ["50%", "50%"],
      itemStyle: { borderColor: "rgba(0,0,0,0.35)", borderWidth: 2 },
      label: { show: false },
      emphasis: { scale: true, scaleSize: 6, itemStyle: { shadowBlur: 20, shadowColor: "rgba(124,156,255,0.4)" } },
      data: byCategory,
      animationEasing: "cubicOut",
      animationDuration: 700,
    }],
  }), [byCategory]);

  const districtOption = useMemo(() => ({
    grid: { top: 20, right: 16, bottom: 40, left: 40 },
    tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
    xAxis: { type: "category", data: byDistrict.map((d) => d.name), axisLabel: { rotate: 30 } },
    yAxis: { type: "value" },
    series: [{
      type: "bar", data: byDistrict.map((d) => d.value),
      itemStyle: {
        borderRadius: [4, 4, 0, 0],
        color: { type: "linear", x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [{ offset: 0, color: "#7c9cff" }, { offset: 1, color: "rgba(124,156,255,0.25)" }] },
      },
      emphasis: { itemStyle: { color: "#a5bcff" } },
      animationDelay: (i: number) => i * 40,
    }],
  }), [byDistrict]);

  const accOption = useMemo(() => ({
    grid: { top: 16, right: 16, bottom: 28, left: 40 },
    tooltip: { trigger: "axis" },
    xAxis: { type: "category", boundaryGap: false, data: PREDICTION_ACCURACY.series.map((_: number, i: number) => `M${i + 1}`) },
    yAxis: { type: "value", min: 60, max: 100 },
    series: [{
      type: "line", smooth: true, symbolSize: 5, showSymbol: false,
      lineStyle: { width: 2, color: "#7c9cff" },
      areaStyle: {
        color: { type: "linear", x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [{ offset: 0, color: "rgba(124,156,255,0.35)" }, { offset: 1, color: "rgba(124,156,255,0)" }] },
      },
      data: PREDICTION_ACCURACY.series,
      markLine: { symbol: "none", label: { show: false }, lineStyle: { color: "rgba(255,255,255,0.15)", type: "dashed" }, data: [{ type: "average", name: "avg" }] },
    }],
  }), []);

  return (
    <div className="space-y-6 p-4 lg:p-6">
      <div>
        <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Crime Analytics</div>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Statewide Trends & District Comparison</h1>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <KpiCard label="Total FIRs" value={FIRS.length.toLocaleString()} delta="+42 WoW" trend="up" icon={<Sigma className="h-4 w-4" />} />
        <KpiCard label="Solved Rate" value="68%" delta="+3 pts" trend="up" icon={<BarChart3 className="h-4 w-4" />} accent="chart-2" />
        <KpiCard label="Avg Resolution" value="14.2d" delta="-1.1d" trend="down" icon={<Timer className="h-4 w-4" />} accent="chart-3" />
        <KpiCard label="Prediction Accuracy" value={`${PREDICTION_ACCURACY.current}%`} delta="+2.1" trend="up" icon={<TrendingUp className="h-4 w-4" />} accent="primary" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-lg border border-border/60 bg-card/50 p-4">
          <div className="mb-2 text-sm font-semibold">Category trend (12 months)</div>
          <EChart option={trendOption} height={288} />
        </div>
        <div className="rounded-lg border border-border/60 bg-card/50 p-4">
          <div className="mb-2 text-sm font-semibold">Category distribution</div>
          <EChart option={donutOption} height={220} />
          <div className="mt-1 grid grid-cols-2 gap-x-3 gap-y-0.5 text-[10px]">
            {byCategory.map((c) => (
              <div key={c.name} className="flex items-center gap-1.5 text-muted-foreground">
                <span className="h-2 w-2 rounded-full" style={{ background: c.itemStyle.color }} />
                <span className="flex-1 truncate">{c.name}</span>
                <span className="mono">{c.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-lg border border-border/60 bg-card/50 p-4">
          <div className="mb-2 text-sm font-semibold">FIRs by district (top 12)</div>
          <EChart option={districtOption} height={288} />
        </div>
        <div className="rounded-lg border border-border/60 bg-card/50 p-4">
          <div className="mb-2 text-sm font-semibold">Prediction accuracy (12 mo)</div>
          <EChart option={accOption} height={200} />
          <div className="mt-3 space-y-1.5">
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Officer workload</div>
            {OFFICER_WORKLOAD.map((o) => (
              <div key={o.name} className="flex items-center gap-2">
                <div className="flex-1 truncate text-xs">{o.name}</div>
                <div className="relative h-1.5 w-24 overflow-hidden rounded-full bg-background/60">
                  <div className="h-full rounded-full bg-primary/70" style={{ width: `${(o.cases / 15) * 100}%` }} />
                </div>
                <div className="mono w-6 text-right text-[11px] text-muted-foreground">{o.cases}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}