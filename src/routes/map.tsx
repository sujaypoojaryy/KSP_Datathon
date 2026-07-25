import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { MaplibreMap } from "@/components/maplibre-map";
import { FIRS, CATEGORIES, type CrimeCategory } from "@/mock/firs";
import { DISTRICTS } from "@/mock/districts";

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: "Crime Map · CrimeMind AI" },
      { name: "description", content: "Geospatial map of FIRs across Karnataka with district and category filters." },
      { property: "og:title", content: "Crime Map · CrimeMind AI" },
      { property: "og:description", content: "Geospatial map of Karnataka crimes." },
    ],
  }),
  component: MapPage,
});

function MapPage() {
  const [cats, setCats] = useState<Set<CrimeCategory>>(new Set(CATEGORIES));
  const [district, setDistrict] = useState<string | "ALL">("ALL");

  const filtered = useMemo(
    () => FIRS.filter((f) => cats.has(f.category) && (district === "ALL" || f.districtId === district)),
    [cats, district]
  );

  const toggle = (c: CrimeCategory) => {
    const n = new Set(cats);
    if (n.has(c)) n.delete(c); else n.add(c);
    setCats(n);
  };

  return (
    <div className="p-4 lg:p-6 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Geospatial Intelligence</div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Karnataka Crime Map</h1>
        </div>
        <div className="flex items-center gap-2 rounded-md border border-border/60 bg-card/60 px-3 py-2 text-xs">
          <span className="text-muted-foreground">Showing</span>
          <span className="mono">{filtered.length}</span>
          <span className="text-muted-foreground">of {FIRS.length} FIRs</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select value={district} onChange={(e) => setDistrict(e.target.value as any)} className="rounded-md border border-border/60 bg-card/60 px-2 py-1.5 text-xs">
          <option value="ALL">All districts</option>
          {DISTRICTS.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => toggle(c)}
              className={`rounded-md border px-2 py-1 text-[11px] transition ${cats.has(c) ? "border-primary/50 bg-primary/15 text-foreground" : "border-border/60 bg-background/40 text-muted-foreground"}`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      <MaplibreMap firs={filtered} height={620} mode="both" />
    </div>
  );
}