import { useState } from "react";
import { Outlet } from "@tanstack/react-router";
import { PageTransition } from "./page-transition";
import { Bell, Command, Search } from "lucide-react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./app-sidebar";
import { CommandPalette, useCommandPaletteHotkey } from "./command-palette";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { NOTIFICATIONS } from "@/mock/alerts";
import { SeverityBadge } from "./severity-badge";
import { Link } from "@tanstack/react-router";

export function AppShell() {
  const [open, setOpen] = useState(false);
  useCommandPaletteHotkey(setOpen);
  const unread = NOTIFICATIONS.filter((n) => n.unread).length;

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border/60 bg-background/80 px-3 backdrop-blur">
            <SidebarTrigger className="text-muted-foreground" />
            <div className="hidden items-center gap-2 text-xs text-muted-foreground md:flex">
              <div className="h-1.5 w-1.5 rounded-full bg-sev-low pulse-dot" />
              <span className="mono uppercase tracking-widest">LIVE · Karnataka State Police</span>
            </div>
            <button
              onClick={() => setOpen(true)}
              className="ml-auto flex h-9 w-full max-w-md items-center gap-2 rounded-md border border-border/70 bg-card/60 px-3 text-sm text-muted-foreground transition hover:border-primary/40 hover:text-foreground"
            >
              <Search className="h-4 w-4" />
              <span>Search cases, FIRs, persons…</span>
              <kbd className="ml-auto flex items-center gap-1 rounded border border-border/60 bg-background/60 px-1.5 py-0.5 mono text-[10px]">
                <Command className="h-3 w-3" />K
              </kbd>
            </button>
            <Popover>
              <PopoverTrigger asChild>
                <button className="relative rounded-md border border-border/60 bg-card/60 p-2 text-muted-foreground transition hover:text-foreground">
                  <Bell className="h-4 w-4" />
                  {unread > 0 && (
                    <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-sev-critical px-1 text-[10px] font-semibold text-primary-foreground">
                      {unread}
                    </span>
                  )}
                </button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-96 p-0">
                <div className="border-b border-border/60 px-4 py-3">
                  <div className="text-sm font-semibold">Smart Notifications</div>
                  <div className="text-xs text-muted-foreground">{unread} unread · prioritized by AI</div>
                </div>
                <div className="max-h-96 divide-y divide-border/60 overflow-y-auto">
                  {NOTIFICATIONS.map((n) => (
                    <Link key={n.id} to={n.deepLink} className="block px-4 py-3 transition hover:bg-accent/40">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium">{n.title}</div>
                          <div className="mt-1 line-clamp-2 text-xs text-muted-foreground">{n.body}</div>
                        </div>
                        <SeverityBadge level={n.severity} />
                      </div>
                      <div className="mt-2 text-[10px] uppercase tracking-widest text-muted-foreground">{n.kind}</div>
                    </Link>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
            <div className="ml-1 flex items-center gap-2 rounded-md border border-border/60 bg-card/60 px-2 py-1.5 text-xs">
              <div className="grid h-6 w-6 place-items-center rounded-full bg-primary/20 text-primary">RK</div>
              <div className="hidden leading-tight md:block">
                <div className="font-medium">Insp. Ravi Kumar</div>
                <div className="mono text-[10px] text-muted-foreground">CID · Zone II</div>
              </div>
            </div>
          </header>
          <main className="min-h-0 flex-1">
            <PageTransition>
              <Outlet />
            </PageTransition>
          </main>
        </div>
      </div>
      <CommandPalette open={open} onOpenChange={setOpen} />
    </SidebarProvider>
  );
}