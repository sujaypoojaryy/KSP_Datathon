import { useEffect, useRef } from "react";
import * as echarts from "echarts/core";
import { LineChart, BarChart, PieChart, RadarChart, ScatterChart } from "echarts/charts";
import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
  TitleComponent,
  DataZoomComponent,
  MarkLineComponent,
  MarkAreaComponent,
  VisualMapComponent,
  PolarComponent,
} from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";

echarts.use([
  LineChart, BarChart, PieChart, RadarChart, ScatterChart,
  GridComponent, TooltipComponent, LegendComponent, TitleComponent,
  DataZoomComponent, MarkLineComponent, MarkAreaComponent, VisualMapComponent, PolarComponent,
  CanvasRenderer,
]);

// Register a dark enterprise theme once (SSR-safe: guarded by module scope).
echarts.registerTheme("crimemind", {
  backgroundColor: "transparent",
  textStyle: { color: "#c5cad6", fontFamily: "inherit" },
  title: { textStyle: { color: "#e6e8ee" } },
  legend: { textStyle: { color: "#9aa1b1" } },
  color: ["#7c9cff", "#8be0c4", "#ffb86b", "#ff8080", "#c78bff", "#66d9e8", "#ffd166", "#ff6b9d", "#a0e878", "#ff5252"],
  categoryAxis: {
    axisLine: { lineStyle: { color: "rgba(255,255,255,0.12)" } },
    axisTick: { show: false },
    axisLabel: { color: "#8a90a2", fontSize: 11 },
    splitLine: { show: false },
  },
  valueAxis: {
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: { color: "#8a90a2", fontSize: 11 },
    splitLine: { lineStyle: { color: "rgba(255,255,255,0.06)", type: "dashed" } },
  },
  tooltip: {
    backgroundColor: "rgba(20,24,34,0.95)",
    borderColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    textStyle: { color: "#e6e8ee", fontSize: 12 },
    extraCssText: "backdrop-filter: blur(6px); border-radius: 8px; box-shadow: 0 8px 24px rgba(0,0,0,0.4);",
  },
});

type Props = {
  // Loose typing: callers build option objects with plain literals and the
  // strict EChartsOption union rejects `type: string`. ECharts accepts them
  // fine at runtime.
  option: Record<string, unknown>;
  height?: number | string;
  className?: string;
};

export function EChart({ option, height = 280, className }: Props) {
  const ref = useRef<HTMLDivElement | null>(null);
  const instRef = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    const inst = echarts.init(ref.current, "crimemind", { renderer: "canvas" });
    instRef.current = inst;
    const ro = new ResizeObserver(() => inst.resize());
    ro.observe(ref.current);
    return () => {
      ro.disconnect();
      inst.dispose();
      instRef.current = null;
    };
  }, []);

  useEffect(() => {
    instRef.current?.setOption(option as any, true);
  }, [option]);

  return <div ref={ref} className={className} style={{ width: "100%", height }} />;
}