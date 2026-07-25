import { useEffect, useRef } from "react";
import { GRAPH } from "@/mock/relationships";

const KIND_COLOR: Record<string, string> = {
  person: "#7c9cff", vehicle: "#66d9e8", phone: "#8be0c4",
  account: "#ffd166", org: "#ff6b9d",
};
const EDGE_COLOR: Record<string, string> = {
  owns: "#6b7280", called: "#8be0c4", transferred_to: "#ffd166", associate_of: "#c78bff",
};

export function RelationshipGraph({ height = 520 }: { height?: number }) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let disposed = false;
    let cy: unknown = null;
    (async () => {
      const cytoscape = (await import("cytoscape")).default;
      if (disposed || !ref.current) return;
      cy = cytoscape({
        container: ref.current,
        elements: [
          ...GRAPH.nodes.map((n) => ({ data: { id: n.id, label: n.label, kind: n.kind, risk: n.risk ?? "" } })),
          ...GRAPH.edges.map((e) => ({ data: { id: e.id, source: e.source, target: e.target, kind: e.kind } })),
        ],
        style: [
          { selector: "node", style: {
              "background-color": (ele: any) => KIND_COLOR[ele.data("kind")] ?? "#7c9cff",
              "label": "data(label)", "color": "#e5e7eb", "font-size": 9, "text-margin-y": -6,
              "text-outline-color": "#0b1220", "text-outline-width": 2,
              "width": 20, "height": 20, "border-width": 2,
              "border-color": (ele: any) => ele.data("risk") === "Critical" ? "#ff5252" : ele.data("risk") === "High" ? "#ffb86b" : "#1f2937",
            } },
          { selector: "edge", style: {
              "width": 1, "curve-style": "bezier", "target-arrow-shape": "triangle",
              "line-color": (ele: any) => EDGE_COLOR[ele.data("kind")] ?? "#6b7280",
              "target-arrow-color": (ele: any) => EDGE_COLOR[ele.data("kind")] ?? "#6b7280",
              "opacity": 0.7,
            } },
        ],
        layout: { name: "cose", animate: false, idealEdgeLength: 90, nodeRepulsion: 6500 } as any,
        wheelSensitivity: 0.25,
      });
    })();
    return () => { disposed = true; try { (cy as any)?.destroy(); } catch { /* noop */ } };
  }, []);

  return (
    <div className="relative overflow-hidden rounded-lg border border-border/60 bg-card/40">
      <div ref={ref} style={{ height }} className="grid-lines" />
      <div className="pointer-events-none absolute left-3 top-3 rounded-md border border-border/60 bg-background/85 p-2 backdrop-blur">
        <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Legend</div>
        <div className="mt-1 grid grid-cols-2 gap-x-3 gap-y-0.5 text-[11px]">
          {Object.entries(KIND_COLOR).map(([k, v]) => (
            <div key={k} className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ background: v }} /> {k}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}