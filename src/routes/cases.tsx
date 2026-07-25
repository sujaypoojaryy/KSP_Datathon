import { createFileRoute, Outlet, useMatch, useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import type { ColDef } from "ag-grid-community";
import { CASES, type Investigation } from "@/mock/cases";
import { FIRS } from "@/mock/firs";
import { DISTRICT_MAP } from "@/mock/districts";
import { DataGrid } from "@/components/data-grid";
import { timeAgo } from "@/lib/format";

export const Route = createFileRoute("/cases")({
  head: () => ({
    meta: [
      { title: "Case Management · CrimeMind AI" },
      { name: "description", content: "Investigation timelines, evidence, entities and smart AI case summaries." },
      { property: "og:title", content: "Case Management · CrimeMind AI" },
      { property: "og:description", content: "Investigation case management." },
    ],
  }),
  component: CasesLayout,
});

type CaseRow = Investigation & { districtName: string; linkedFirs: number };

function priorityCell(p: string) {
  const map: Record<string, string> = {
    Critical: "bg-sev-critical/15 text-sev-critical border-sev-critical/40",
    High: "bg-sev-high/15 text-sev-high border-sev-high/40",
    Medium: "bg-sev-med/15 text-sev-med border-sev-med/40",
    Low: "bg-sev-low/15 text-sev-low border-sev-low/40",
  };
  return `<span class="inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-widest ${map[p] ?? ""}">${p}</span>`;
}

function CasesLayout() {
  const nav = useNavigate();
  const isDetail = useMatch({ from: "/cases/$id", shouldThrow: false });

  const caseRows: CaseRow[] = useMemo(
    () => CASES.map((c) => ({
      ...c,
      districtName: DISTRICT_MAP[c.district]?.name ?? c.district,
      linkedFirs: c.firIds.length,
    })),
    []
  );

  const firRows = useMemo(
    () => FIRS.slice(0, 300).map((f) => ({
      id: f.id, number: f.number, category: f.category, priority: f.priority,
      districtName: DISTRICT_MAP[f.districtId]?.name ?? f.districtId,
      status: f.status, officer: f.officer, complainant: f.complainant,
      registeredAt: f.registeredAt, summary: f.summary,
    })),
    []
  );

  const caseCols = useMemo<ColDef<CaseRow>[]>(() => [
    { field: "priority", headerName: "Priority", width: 110, cellRenderer: (p: any) => <span dangerouslySetInnerHTML={{ __html: priorityCell(p.value) }} /> },
    { field: "number", headerName: "Case #", width: 130, cellClass: "mono" },
    { field: "title", headerName: "Title", minWidth: 240, flex: 2 },
    { field: "status", headerName: "Status", width: 150 },
    { field: "districtName", headerName: "District", width: 140 },
    { field: "officer", headerName: "IO", width: 160 },
    { field: "linkedFirs", headerName: "FIRs", width: 80, type: "numericColumn" },
    { field: "updatedAt", headerName: "Updated", width: 140, valueFormatter: (p: any) => timeAgo(p.value) },
  ], []);

  const firCols = useMemo<ColDef<any>[]>(() => [
    { field: "priority", headerName: "Priority", width: 110, cellRenderer: (p: any) => <span dangerouslySetInnerHTML={{ __html: priorityCell(p.value) }} /> },
    { field: "number", headerName: "FIR #", width: 150, cellClass: "mono" },
    { field: "category", headerName: "Category", width: 130, rowGroup: false, enableRowGroup: true },
    { field: "districtName", headerName: "District", width: 140, enableRowGroup: true },
    { field: "status", headerName: "Status", width: 170 },
    { field: "officer", headerName: "Officer", width: 160 },
    { field: "complainant", headerName: "Complainant", width: 160 },
    { field: "registeredAt", headerName: "Registered", width: 140, valueFormatter: (p: any) => timeAgo(p.value) },
    { field: "summary", headerName: "Summary", flex: 2, minWidth: 280, tooltipField: "summary" },
  ], []);

  if (isDetail) {
    return <div className="min-h-0 overflow-y-auto"><Outlet /></div>;
  }

  return (
    <div className="space-y-4 p-4 lg:p-6">
      <div>
        <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Investigation Workbench</div>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Cases & FIRs</h1>
        <p className="mt-1 text-xs text-muted-foreground">
          {caseRows.length} investigations · {firRows.length} FIRs shown · click a row to open the workbench.
        </p>
      </div>

      <div>
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
          <span>Investigations</span>
          <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-widest text-primary">{caseRows.length}</span>
        </div>
        <DataGrid<CaseRow>
          rows={caseRows}
          columns={caseCols}
          height={420}
          exportName="investigations"
          quickFilterPlaceholder="Search cases…"
          onRowClick={(r) => nav({ to: "/cases/$id", params: { id: r.id } })}
        />
      </div>

      <div>
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
          <span>First Information Reports</span>
          <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-widest text-primary">{firRows.length}</span>
        </div>
        <DataGrid
          rows={firRows}
          columns={firCols}
          height={520}
          exportName="firs"
          quickFilterPlaceholder="Search FIRs, officers, complainants…"
        />
      </div>
    </div>
  );
}