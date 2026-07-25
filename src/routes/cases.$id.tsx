import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { CASE_MAP, type Investigation } from "@/mock/cases";
import { DISTRICT_MAP } from "@/mock/districts";
import { SeverityBadge } from "@/components/severity-badge";
import { formatDateTime, timeAgo } from "@/lib/format";
import { OFFENDERS, VEHICLES, PHONES, ACCOUNTS, VICTIMS } from "@/mock/entities";
import { Check, CheckCircle2, CircleDot, Clock, FileText, Sparkles, User } from "lucide-react";

export const Route = createFileRoute("/cases/$id")({
  loader: ({ params }) => {
    const c = CASE_MAP[params.id];
    if (!c) throw notFound();
    return { case: c };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.case.number} · ${loaderData.case.title} · CrimeMind AI` },
          { name: "description", content: loaderData.case.summary },
          { property: "og:title", content: `${loaderData.case.number} · ${loaderData.case.title}` },
          { property: "og:description", content: loaderData.case.summary },
        ]
      : [{ title: "Case · CrimeMind AI" }, { name: "robots", content: "noindex" }],
  }),
  component: CaseDetail,
  notFoundComponent: () => (
    <div className="p-8 text-center text-sm text-muted-foreground">Case not found. <Link to="/cases" className="text-primary hover:underline">Back to list</Link></div>
  ),
});

function CaseDetail() {
  const { case: c } = Route.useLoaderData() as { case: Investigation };
  const persons = c.offenderIds.map((id: string) => OFFENDERS.find((o) => o.id === id)!).filter(Boolean);
  const victims = c.victimIds.map((id: string) => VICTIMS.find((v) => v.id === id)!).filter(Boolean);
  const vehicles = c.vehicleIds.map((id: string) => VEHICLES.find((v) => v.id === id)!).filter(Boolean);
  const phones = c.phoneIds.map((id: string) => PHONES.find((v) => v.id === id)!).filter(Boolean);
  const accts = c.accountIds.map((id: string) => ACCOUNTS.find((v) => v.id === id)!).filter(Boolean);

  return (
    <div className="p-4 lg:p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <SeverityBadge level={c.priority} />
            <span className="mono text-xs text-muted-foreground">{c.number}</span>
            <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-widest text-primary">{c.status}</span>
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">{c.title}</h1>
          <div className="mt-0.5 text-xs text-muted-foreground">
            {DISTRICT_MAP[c.district]?.name ?? c.district} · IO {c.officer} · assigned {timeAgo(c.assignedAt)} · updated {timeAgo(c.updatedAt)}
          </div>
        </div>
        <div className="flex gap-2">
          <button className="rounded-md border border-border/60 bg-card/60 px-3 py-1.5 text-xs">Export PDF</button>
          <button className="rounded-md bg-primary px-3 py-1.5 text-xs text-primary-foreground">Ask Assistant</button>
        </div>
      </div>

      {/* Smart Summary */}
      <div className="rounded-lg border border-border/60 bg-card/50 p-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <div className="text-sm font-semibold">AI Smart Summary</div>
          <span className="rounded bg-sev-low/15 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-widest text-sev-low">86% conf</span>
        </div>
        <p className="mt-2 text-sm text-foreground/90">{c.summary}</p>
        <div className="mt-2 grid gap-2 text-[11px] text-muted-foreground md:grid-cols-3">
          <div><span className="text-foreground">Key insight:</span> MO consistent with 4 open FIRs in adjacent districts.</div>
          <div><span className="text-foreground">Next step:</span> Request CDR dump for phones {phones.slice(0, 2).map((p) => p.number).join(", ")}.</div>
          <div><span className="text-foreground">Risk:</span> Suspect PER-1023 flagged as repeat offender.</div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        {/* Timeline */}
        <div className="rounded-lg border border-border/60 bg-card/50 p-4">
          <div className="mb-3 flex items-center gap-2">
            <Clock className="h-4 w-4 text-chart-2" />
            <div className="text-sm font-semibold">Investigation Timeline</div>
          </div>
          <ol className="relative ml-2 border-l border-border/60">
            {c.timeline.map((e: Investigation["timeline"][number]) => {
              const icon = e.status === "done" ? <CheckCircle2 className="h-3.5 w-3.5 text-sev-low" /> : e.status === "in-progress" ? <CircleDot className="h-3.5 w-3.5 text-sev-med" /> : e.status === "blocked" ? <Check className="h-3.5 w-3.5 text-sev-critical" /> : <CircleDot className="h-3.5 w-3.5 text-muted-foreground" />;
              return (
                <li key={e.id} className="mb-4 ml-4">
                  <span className="absolute -left-[9px] mt-1 grid h-4 w-4 place-items-center rounded-full border border-border/60 bg-background">{icon}</span>
                  <div className="flex items-center gap-2">
                    <div className="text-sm font-medium">{e.title}</div>
                    <div className="mono text-[10px] uppercase tracking-widest text-muted-foreground">{e.status}</div>
                  </div>
                  <div className="text-[11px] text-muted-foreground">{formatDateTime(e.at)} · {e.officer}</div>
                  <div className="mt-1 text-xs text-foreground/90">{e.detail}</div>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Entities */}
        <aside className="space-y-3">
          <Section title="Persons" icon={<User className="h-3.5 w-3.5" />}>
            {persons.map((p: typeof persons[number]) => (
              <Row key={p.id} left={p.name} right={<SeverityBadge level={p.risk} />} mono={`${p.id} · ${p.priors} priors`} />
            ))}
            {victims.map((v: typeof victims[number]) => (
              <Row key={v.id} left={`${v.name} (victim)`} right={<span className="text-[10px] text-muted-foreground">{v.gender}</span>} mono={v.id} />
            ))}
          </Section>
          <Section title="Vehicles">
            {vehicles.map((v: typeof vehicles[number]) => <Row key={v.id} left={`${v.make} ${v.model} · ${v.color}`} right={<span className="mono text-[11px]">{v.plate}</span>} mono={v.id} />)}
          </Section>
          <Section title="Phones">
            {phones.map((p: typeof phones[number]) => <Row key={p.id} left={p.number} mono={`IMEI ${p.imei.slice(0, 8)}…`} />)}
          </Section>
          <Section title="Accounts">
            {accts.map((a: typeof accts[number]) => <Row key={a.id} left={`${a.bank} · …${a.number.slice(-4)}`} right={a.suspicious ? <SeverityBadge level="High">FLAGGED</SeverityBadge> : null} mono={a.id} />)}
          </Section>
        </aside>
      </div>

      {/* Evidence */}
      <div className="rounded-lg border border-border/60 bg-card/50 p-4">
        <div className="mb-3 flex items-center gap-2">
          <FileText className="h-4 w-4 text-chart-3" />
          <div className="text-sm font-semibold">Evidence Locker</div>
          <span className="text-xs text-muted-foreground">{c.evidence.length} items</span>
        </div>
        <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
          {c.evidence.map((e: Investigation["evidence"][number]) => (
            <div key={e.id} className="rounded-md border border-border/60 bg-background/40 p-3">
              <div className="flex items-center gap-2">
                <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-widest text-primary">{e.kind}</span>
                <span className="mono text-[10px] text-muted-foreground">{e.id}</span>
              </div>
              <div className="mt-1 text-sm font-medium">{e.title}</div>
              <div className="text-[11px] text-muted-foreground">{formatDateTime(e.collectedAt)} · {e.officer}</div>
              <div className="mt-1 text-[11px] text-foreground/80">{e.notes}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Section({ title, icon, children }: { title: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border/60 bg-card/50 p-3">
      <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
        {icon}{title}
      </div>
      <div className="mt-2 space-y-1.5">{children}</div>
    </div>
  );
}

function Row({ left, right, mono }: { left: React.ReactNode; right?: React.ReactNode; mono?: string }) {
  return (
    <div className="rounded-md border border-border/60 bg-background/40 px-2 py-1.5">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1 truncate text-xs">{left}</div>
        {right}
      </div>
      {mono && <div className="mono text-[10px] text-muted-foreground">{mono}</div>}
    </div>
  );
}