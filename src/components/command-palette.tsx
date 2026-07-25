import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator,
} from "@/components/ui/command";
import { Activity, BarChart3, Bot, FileText, Folder, Map as MapIcon, Network, Search } from "lucide-react";
import { FIRS } from "@/mock/firs";
import { CASES } from "@/mock/cases";
import { OFFENDERS } from "@/mock/entities";

const NAV = [
  { label: "Dashboard", to: "/", icon: Activity },
  { label: "AI Assistant", to: "/assistant", icon: Bot },
  { label: "Analytics", to: "/analytics", icon: BarChart3 },
  { label: "Crime Map", to: "/map", icon: MapIcon },
  { label: "Network Analysis", to: "/network", icon: Network },
  { label: "Cases", to: "/cases", icon: Folder },
  { label: "Reports", to: "/reports", icon: FileText },
] as const;

export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const navigate = useNavigate();
  const go = (to: string) => {
    onOpenChange(false);
    navigate({ to });
  };
  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Search cases, FIRs, persons, or jump to a page…" />
      <CommandList>
        <CommandEmpty>No results.</CommandEmpty>
        <CommandGroup heading="Navigate">
          {NAV.map((n) => (
            <CommandItem key={n.to} onSelect={() => go(n.to)}>
              <n.icon className="mr-2 h-4 w-4" /> {n.label}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Cases">
          {CASES.slice(0, 6).map((c) => (
            <CommandItem key={c.id} onSelect={() => go(`/cases/${c.id}`)}>
              <Folder className="mr-2 h-4 w-4" />
              <span className="truncate">{c.title}</span>
              <span className="ml-auto mono text-xs text-muted-foreground">{c.number}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Recent FIRs">
          {FIRS.slice(0, 6).map((f) => (
            <CommandItem key={f.id} onSelect={() => go(`/cases`)}>
              <Search className="mr-2 h-4 w-4" />
              <span className="mono text-xs">{f.number}</span>
              <span className="ml-2 truncate text-muted-foreground">{f.category} · {f.summary.slice(0, 60)}…</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Persons of Interest">
          {OFFENDERS.slice(0, 5).map((o) => (
            <CommandItem key={o.id} onSelect={() => go("/network")}>
              <Network className="mr-2 h-4 w-4" />
              <span>{o.name}</span>
              <span className="ml-auto text-xs text-muted-foreground">{o.risk} · {o.priors} priors</span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}

export function useCommandPaletteHotkey(setOpen: (v: boolean) => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setOpen]);
}