import { useEffect, useMemo, useRef } from "react";
import type { CrimeCategory, FIR } from "@/mock/firs";

type Props = { firs: FIR[]; height?: number };

const COLOR: Record<CrimeCategory, string> = {
  Cybercrime: "#7c9cff", Theft: "#8be0c4", Burglary: "#ffb86b",
  Assault: "#ff8080", Narcotics: "#c78bff", "MV Theft": "#66d9e8",
  Fraud: "#ffd166", POCSO: "#ff6b9d", "Missing Persons": "#a0e878", Homicide: "#ff5252",
};

export function KarnatakaMap({ firs, height = 520 }: Props) {
  const ref = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<unknown>(null);
  const layerRef = useRef<unknown>(null);

  useEffect(() => {
    let disposed = false;
    (async () => {
      const L = (await import("leaflet")).default;
      await import("leaflet/dist/leaflet.css");
      if (disposed || !ref.current) return;
      if (!mapRef.current) {
        const m = L.map(ref.current, { zoomControl: true, attributionControl: false }).setView([14.7, 76.2], 6.4);
        L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png", { subdomains: "abcd", maxZoom: 19 }).addTo(m);
        L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_only_labels/{z}/{x}/{y}{r}.png", { subdomains: "abcd", maxZoom: 19 }).addTo(m);
        mapRef.current = m;
      }
    })();
    return () => { disposed = true; };
  }, []);

  useEffect(() => {
    let disposed = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (disposed) return;
      const m = mapRef.current as any;
      if (!m) return;
      if (layerRef.current) m.removeLayer(layerRef.current as any);
      const group = L.layerGroup();
      firs.forEach((f) => {
        L.circleMarker([f.lat, f.lng], {
          radius: f.priority === "Critical" ? 7 : f.priority === "High" ? 5 : 4,
          color: COLOR[f.category], weight: 1, fillColor: COLOR[f.category],
          fillOpacity: 0.55,
        }).bindTooltip(`<div class="mono">${f.number}</div><div>${f.category} · ${f.priority}</div>`, { direction: "top" }).addTo(group);
      });
      group.addTo(m);
      layerRef.current = group;
    })();
    return () => { disposed = true; };
  }, [firs]);

  const legend = useMemo(() => Object.entries(COLOR), []);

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