import { useQuery } from "@tanstack/react-query";
import { Link, useRouterState } from "@tanstack/react-router";
import { History, LayoutDashboard, ListChecks, Megaphone, ScanSearch, Settings } from "lucide-react";

import { BrandMark } from "@/components/brand-logo";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { itemsQuery } from "@/lib/queries";

const NAV = [
  { title: "Dashboard", to: "/", icon: LayoutDashboard },
  { title: "Analyze Chat", to: "/analyze", icon: ScanSearch },
  { title: "Extracted Tasks", to: "/tasks", icon: ListChecks },
  { title: "Announcements", to: "/announcements", icon: Megaphone },
  { title: "Chat History", to: "/history", icon: History },
  { title: "Settings", to: "/settings", icon: Settings },
] as const;

export function AppSidebar() {
  const { setOpenMobile } = useSidebar();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { data: items } = useQuery(itemsQuery);

  const pending = items?.filter((item) => !item.completed) ?? [];
  const badges: Partial<Record<(typeof NAV)[number]["to"], number>> = {
    "/tasks": pending.filter((item) => item.category !== "announcement").length,
    "/announcements": pending.filter((item) => item.category === "announcement").length,
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-14 justify-center px-3">
        <Link
          to="/"
          onClick={() => setOpenMobile(false)}
          className="flex items-center gap-2.5 rounded-md outline-hidden focus-visible:ring-3 focus-visible:ring-ring group-data-[collapsible=icon]:justify-center"
        >
          <BrandMark className="size-6 group-data-[collapsible=icon]:size-6" />
          <span className="truncate text-[15px] font-semibold tracking-tight text-foreground group-data-[collapsible=icon]:hidden">
            Chat Detective
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {NAV.map((item) => {
                const active = pathname === item.to;
                const badge = badges[item.to];
                return (
                  <SidebarMenuItem key={item.to}>
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      tooltip={item.title}
                      className="h-9 text-[13.5px] font-medium text-sidebar-foreground transition-colors duration-150 data-[active=true]:font-medium data-[active=true]:[&>svg]:text-primary"
                    >
                      <Link to={item.to} onClick={() => setOpenMobile(false)}>
                        <item.icon className="text-muted-foreground transition-colors" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                    {badge ? (
                      <SidebarMenuBadge className="top-2 text-[11px] font-medium text-muted-foreground tabular-nums">
                        {badge}
                      </SidebarMenuBadge>
                    ) : null}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-3">
        <Link
          to="/settings"
          onClick={() => setOpenMobile(false)}
          className="flex items-center gap-2.5 rounded-md outline-hidden transition-colors focus-visible:ring-3 focus-visible:ring-ring group-data-[collapsible=icon]:justify-center"
        >
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[11px] font-semibold text-primary">
            HP
          </span>
          <span className="min-w-0 group-data-[collapsible=icon]:hidden">
            <span className="block truncate text-[13px] font-medium text-foreground">
              Harshit Prasad
            </span>
            <span className="block truncate text-xs text-muted-foreground">Student</span>
          </span>
        </Link>
      </SidebarFooter>
    </Sidebar>
  );
}
