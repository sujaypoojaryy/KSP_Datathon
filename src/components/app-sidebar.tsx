import { Link, useRouterState } from "@tanstack/react-router";
import { Activity, BarChart3, Bot, FileText, Folder, Map as MapIcon, Network, Shield } from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
} from "@/components/ui/sidebar";

const NAV = [
  { label: "Dashboard", to: "/", icon: Activity },
  { label: "AI Assistant", to: "/assistant", icon: Bot },
  { label: "Analytics", to: "/analytics", icon: BarChart3 },
  { label: "Crime Map", to: "/map", icon: MapIcon },
  { label: "Network", to: "/network", icon: Network },
  { label: "Cases", to: "/cases", icon: Folder },
  { label: "Reports", to: "/reports", icon: FileText },
] as const;

export function AppSidebar() {
  const path = useRouterState({ select: (r) => r.location.pathname });
  const isActive = (to: string) => (to === "/" ? path === "/" : path.startsWith(to));
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 py-2">
          <div className="grid h-8 w-8 place-items-center rounded-md bg-gradient-to-br from-primary/90 to-chart-5/70 shadow-lg shadow-primary/20">
            <Shield className="h-4 w-4 text-primary-foreground" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold leading-tight">CrimeMind AI</div>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Karnataka Command</div>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Intelligence</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV.map((n) => (
                <SidebarMenuItem key={n.to}>
                  <SidebarMenuButton asChild isActive={isActive(n.to)} tooltip={n.label}>
                    <Link to={n.to}>
                      <n.icon className="h-4 w-4" />
                      <span>{n.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <div className="flex items-center gap-2 rounded-md border border-border/60 bg-card/60 px-2 py-2 text-xs">
          <div className="h-2 w-2 rounded-full bg-sev-low pulse-dot" />
          <span className="text-muted-foreground">Secure Session</span>
          <span className="ml-auto mono text-[10px] text-muted-foreground">v1.0</span>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}