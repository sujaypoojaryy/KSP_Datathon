import { createFileRoute } from "@tanstack/react-router";
import { RelationshipGraph } from "@/components/relationship-graph";
import { OFFENDERS } from "@/mock/entities";
import { SeverityBadge } from "@/components/severity-badge";

export const Route = createFileRoute("/network")({
  head: () => ({
    meta: [
      { title: "Network Analysis · CrimeMind AI" },
      { name: "description", content: "Relationship graph of persons, vehicles, phones, accounts, and criminal organizations." },
      { property: "og:title", content: "Network Analysis · CrimeMind AI" },
      { property: "og:description", content: "Criminal network relationship graph." },
    ],
  }),
  component: NetworkPage,
});

function NetworkPage() {
  const risky = OFFENDERS.filter((o) => o.risk === "Critical" || o.risk === "High").slice(0, 8);
  return (
    <div className="p-4 lg:p-6 space-y-4">
      <div>
        <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Criminal Network</div>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Relationship Intelligence Graph</h1>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <RelationshipGraph height={620} />
        <aside className="rounded-lg border border-border/60 bg-card/50 p-3">
          <div className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">High-risk persons</div>
          <div className="mt-2 space-y-2">
            {risky.map((o) => (
              <div key={o.id} className="rounded-md border border-border/60 bg-background/40 p-2.5">
                <div className="flex items-center gap-2">
                  <div className="grid h-8 w-8 place-items-center rounded-full bg-primary/15 text-primary text-xs">{o.name.split(" ").map((s) => s[0]).join("")}</div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{o.name}</div>
                    <div className="mono text-[10px] uppercase text-muted-foreground">{o.id} · {o.priors} priors</div>
                  </div>
                  <SeverityBadge level={o.risk} className="ml-auto" />
                </div>
                <div className="mt-1 text-[11px] text-muted-foreground">Alias '{o.alias}' · District {o.district}</div>
              </div>
            ))}
          </div>
          <div className="mt-3 rounded-md border border-border/60 bg-background/40 p-2.5 text-[11px] text-muted-foreground">
            <div className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">Community insight</div>
            <div className="mt-1">3 offenders form a connected sub-network with 4 shared contacts and one common beneficiary. Community score 0.71.</div>
          </div>
        </aside>
      </div>
    </div>
  );
}