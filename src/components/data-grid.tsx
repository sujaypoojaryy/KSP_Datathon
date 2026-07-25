import { useEffect, useMemo, useRef, useState } from "react";
import { AgGridReact } from "ag-grid-react";
import type { ColDef, GridApi, GridReadyEvent } from "ag-grid-community";
import {
  AllCommunityModule,
  ModuleRegistry,
  themeQuartz,
  colorSchemeDarkBlue,
} from "ag-grid-community";
import { Download, Search } from "lucide-react";

ModuleRegistry.registerModules([AllCommunityModule]);

// Enterprise dark theme aligned to CrimeMind palette.
const gridTheme = themeQuartz.withPart(colorSchemeDarkBlue).withParams({
  backgroundColor: "transparent",
  foregroundColor: "#e6e8ee",
  headerBackgroundColor: "rgba(255,255,255,0.03)",
  headerTextColor: "#9aa1b1",
  headerFontWeight: 500,
  headerFontSize: 11,
  fontSize: 12,
  fontFamily: "inherit",
  rowHoverColor: "rgba(124,156,255,0.08)",
  selectedRowBackgroundColor: "rgba(124,156,255,0.14)",
  borderColor: "rgba(255,255,255,0.06)",
  cellHorizontalPadding: 10,
  rowHeight: 36,
  headerHeight: 34,
  wrapperBorder: false,
  accentColor: "#7c9cff",
  browserColorScheme: "dark",
});

type Props<T> = {
  rows: T[];
  columns: ColDef<T>[];
  height?: number | string;
  onRowClick?: (row: T) => void;
  exportName?: string;
  toolbar?: React.ReactNode;
  quickFilterPlaceholder?: string;
};

export function DataGrid<T extends Record<string, unknown>>({
  rows, columns, height = 520, onRowClick, exportName = "export", toolbar, quickFilterPlaceholder = "Quick filter…",
}: Props<T>) {
  const apiRef = useRef<GridApi<T> | null>(null);
  const [q, setQ] = useState("");

  const defaultColDef = useMemo<ColDef<T>>(() => ({
    resizable: true,
    sortable: true,
    filter: true,
    flex: 1,
    minWidth: 90,
  }), []);

  const onGridReady = (e: GridReadyEvent<T>) => { apiRef.current = e.api; };

  useEffect(() => {
    apiRef.current?.setGridOption("quickFilterText", q);
  }, [q]);

  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-border/60 bg-card/40">
      <div className="flex flex-wrap items-center gap-2 border-b border-border/60 px-3 py-2">
        <div className="flex items-center gap-2 rounded-md border border-border/60 bg-background/40 px-2">
          <Search className="h-3.5 w-3.5 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={quickFilterPlaceholder}
            className="h-7 w-52 bg-transparent text-xs outline-none"
          />
        </div>
        {toolbar}
        <button
          onClick={() => apiRef.current?.exportDataAsCsv({ fileName: `${exportName}.csv` })}
          className="ml-auto inline-flex items-center gap-1.5 rounded-md border border-border/60 bg-background/40 px-2 py-1 text-xs text-muted-foreground transition hover:text-foreground"
        >
          <Download className="h-3.5 w-3.5" /> CSV
        </button>
      </div>
      <div style={{ height, width: "100%" }}>
        <AgGridReact<T>
          theme={gridTheme}
          rowData={rows}
          columnDefs={columns}
          defaultColDef={defaultColDef}
          onGridReady={onGridReady}
          animateRows
          pagination
          paginationPageSize={25}
          paginationPageSizeSelector={[25, 50, 100]}
          onRowClicked={(e) => e.data && onRowClick?.(e.data)}
          suppressCellFocus
          rowClass="cursor-pointer"
        />
      </div>
    </div>
  );
}