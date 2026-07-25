import { useEffect, useMemo, useRef } from "react";
import type { CrimeCategory, FIR } from "@/mock/firs";

type Props = { firs: FIR[]; height?: number; mode?: "clusters" | "heatmap" | "both" };

const COLOR: Record<CrimeCategory, string> = {
  Cybercrime: "#7c9cff", Theft: "#8be0c4", Burglary: "#ffb86b",
  Assault: "#ff8080", Narcotics: "#c78bff", "MV Theft": "#66d9e8",
  Fraud: "#ffd166", POCSO: "#ff6b9d", "Missing Persons": "#a0e878", Homicide: "#ff5252",
};

const STYLE_URL = "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";

export function MaplibreMap({ firs, height = 560, mode = "both" }: Props) {
  const ref = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);
  const readyRef = useRef(false);

  const geojson = useMemo(() => ({
    type: "FeatureCollection" as const,
    features: firs.map((f) => ({
      type: "Feature" as const,
      geometry: { type: "Point" as const, coordinates: [f.lng, f.lat] },
      properties: {
        id: f.id, number: f.number, category: f.category, priority: f.priority,
        color: COLOR[f.category] ?? "#7c9cff",
        weight: f.priority === "Critical" ? 3 : f.priority === "High" ? 2 : 1,
      },
    })),
  }), [firs]);

  useEffect(() => {
    let disposed = false;
    (async () => {
      const [mod] = await Promise.all([
        import("maplibre-gl") as unknown as Promise<any>,
        import("maplibre-gl/dist/maplibre-gl.css") as unknown as Promise<any>,
      ]);
      const maplibregl: any = mod?.default ?? mod;
      if (disposed || !ref.current) return;
      const map = new maplibregl.Map({
        container: ref.current,
        style: STYLE_URL,
        center: [76.5, 14.7],
        zoom: 5.6,
        attributionControl: false,
        pitchWithRotate: false,
      });
      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
      map.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-right");
      map.addControl(new maplibregl.ScaleControl({ maxWidth: 100, unit: "metric" }), "bottom-left");
      mapRef.current = map;

      map.on("load", () => {
        readyRef.current = true;
        map.addSource("firs", { type: "geojson", data: geojson, cluster: true, clusterRadius: 45, clusterMaxZoom: 12 });

        if (mode === "heatmap" || mode === "both") {
          map.addLayer({
            id: "firs-heat",
            type: "heatmap",
            source: "firs",
            maxzoom: 11,
            paint: {
              "heatmap-weight": ["get", "weight"],
              "heatmap-intensity": ["interpolate", ["linear"], ["zoom"], 4, 0.4, 11, 2.2],
              "heatmap-radius": ["interpolate", ["linear"], ["zoom"], 4, 12, 11, 40],
              "heatmap-opacity": ["interpolate", ["linear"], ["zoom"], 8, 0.85, 12, 0.15],
              "heatmap-color": [
                "interpolate", ["linear"], ["heatmap-density"],
                0, "rgba(0,0,0,0)",
                0.15, "rgba(124,156,255,0.35)",
                0.4, "rgba(139,224,196,0.55)",
                0.65, "rgba(255,209,102,0.75)",
                0.85, "rgba(255,128,128,0.85)",
                1, "rgba(255,82,82,0.95)",
              ],
            },
          });
        }

        if (mode === "clusters" || mode === "both") {
          map.addLayer({
            id: "firs-clusters",
            type: "circle",
            source: "firs",
            filter: ["has", "point_count"],
            paint: {
              "circle-color": [
                "step", ["get", "point_count"],
                "rgba(124,156,255,0.55)", 25,
                "rgba(255,184,107,0.65)", 100,
                "rgba(255,128,128,0.75)",
              ],
              "circle-radius": ["step", ["get", "point_count"], 14, 25, 20, 100, 28],
              "circle-stroke-color": "rgba(255,255,255,0.25)",
              "circle-stroke-width": 1,
            },
          });
          map.addLayer({
            id: "firs-cluster-count",
            type: "symbol",
            source: "firs",
            filter: ["has", "point_count"],
            layout: {
              "text-field": "{point_count_abbreviated}",
              "text-size": 11,
              "text-font": ["Open Sans Semibold", "Arial Unicode MS Bold"],
            },
            paint: { "text-color": "#0f1320" },
          });

          map.addLayer({
            id: "firs-points",
            type: "circle",
            source: "firs",
            filter: ["!", ["has", "point_count"]],
            paint: {
              "circle-color": ["get", "color"],
              "circle-radius": ["match", ["get", "priority"], "Critical", 6, "High", 5, 4],
              "circle-opacity": 0.85,
              "circle-stroke-color": "rgba(255,255,255,0.4)",
              "circle-stroke-width": 0.8,
            },
          });

          map.on("click", "firs-clusters", (e: any) => {
            const features = map.queryRenderedFeatures(e.point, { layers: ["firs-clusters"] });
            const clusterId = features[0]?.properties?.cluster_id;
            const src = map.getSource("firs") as any;
            src.getClusterExpansionZoom(clusterId).then((zoom: number) => {
              map.easeTo({ center: (features[0].geometry as any).coordinates, zoom });
            });
          });

          const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, className: "cm-popup" });
          map.on("mouseenter", "firs-points", (e: any) => {
            map.getCanvas().style.cursor = "pointer";
            const f = e.features?.[0];
            if (!f) return;
            const p = f.properties as any;
            const [lng, lat] = (f.geometry as any).coordinates;
            popup.setLngLat([lng, lat]).setHTML(
              `<div style="font-family:ui-monospace,monospace;font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:#9aa1b1">${p.number}</div>
               <div style="font-size:12px;margin-top:2px;color:#e6e8ee"><span style="display:inline-block;width:8px;height:8px;border-radius:99px;background:${p.color};margin-right:6px;vertical-align:middle"></span>${p.category} · ${p.priority}</div>`
            ).addTo(map);
          });
          map.on("mouseleave", "firs-points", () => { map.getCanvas().style.cursor = ""; popup.remove(); });
        }
      });
    })();

    return () => {
      disposed = true;
      mapRef.current?.remove();
      mapRef.current = null;
      readyRef.current = false;
    };
  }, [mode]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    const src = map.getSource("firs");
    if (src) src.setData(geojson);
  }, [geojson]);

  const legend = Object.entries(COLOR);

  return (
    <div className="relative overflow-hidden rounded-lg border border-border/60 bg-card/40">
      <div ref={ref} style={{ height }} className="grid-lines" />
      <div className="pointer-events-none absolute right-3 top-3 rounded-md border border-border/60 bg-background/85 p-2 backdrop-blur">
        <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Categories</div>
        <div className="mt-1 grid grid-cols-2 gap-x-3 gap-y-0.5 text-[11px]">
          {legend.map(([k, v]) => (
            <div key={k} className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ background: v }} /> {k}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}