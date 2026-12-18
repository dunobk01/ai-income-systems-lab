import { Link, Outlet, createFileRoute, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import {
  LayoutDashboard, BookOpen, Sparkles, Wrench, Workflow, Package,
  Megaphone, BarChart3, Settings, Shield, LogOut, ChevronLeft, Menu, Bot,
  Users, Trophy, MessageSquare,
} from "lucide-react";

import { useAuth } from "@/lib/auth-context";
import { RETURNING_MEMBER_KEY, signedOutDestination } from "@/lib/auth-redirect";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger,
  SidebarHeader, SidebarFooter, useSidebar,
} from "@/components/ui/sidebar";

export const Route = createFileRoute("/_authenticated")({
  component: AuthenticatedLayout,
});

const nav = [
  { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  { label: "Course", to: "/course", icon: BookOpen },
  { label: "AI Assistant", to: "/assistant", icon: MessageSquare },
  { label: "Prompt Library", to: "/prompts", icon: Sparkles },
  { label: "Tool Stack", to: "/tools", icon: Wrench },
  { label: "n8n Workflows", to: "/workflows", icon: Workflow },
  { label: "Product Builder", to: "/builders/product", icon: Package },
  { label: "Funnel Builder", to: "/builders/funnel", icon: Megaphone },
  { label: "Agent Generator", to: "/builders/agent", icon: Bot },
  { label: "The Lab", to: "/community", icon: Users },
  { label: "Wall of Wins", to: "/wins", icon: Trophy },
  { label: "Progress", to: "/progress", icon: BarChart3 },
];

function AuthenticatedLayout() {
  const { user, loading, isAdmin, signOut, profile } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const signOutRedirectStarted = useRef(false);

  useEffect(() => {
    if (!loading && !user && !signOutRedirectStarted.current) {
      signOutRedirectStarted.current = true;
      let returning = false;
      try { returning = localStorage.getItem(RETURNING_MEMBER_KEY) === "1"; } catch { /* storage blocked */ }
      // Navigate once: a route update must not turn the destination into a second redirect.
      void navigate({ to: signedOutDestination(pathname, returning), search: { redirect: pathname }, replace: true });
    }
  }, [loading, user, navigate, pathname]);

  if (loading || !user) {
    return (
      <div className="min-h-screen grid place-items-center bg-background">
        <div className="text-sm text-muted-foreground">Loading your lab…</div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <Sidebar collapsible="icon">
          <SidebarHeader className="px-3 py-4">
            <Logo />
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Lab</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {nav.map((item) => {
                    const active = pathname === item.to || pathname.startsWith(item.to + "/");
                    return (
                      <SidebarMenuItem key={item.to}>
                        <SidebarMenuButton asChild isActive={active}>
                          <Link to={item.to} className="flex items-center gap-2">
                            <item.icon className="h-4 w-4" />
                            <span>{item.label}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            {isAdmin && (
              <SidebarGroup>
                <SidebarGroupLabel>Admin</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    <SidebarMenuItem>
                      <SidebarMenuButton asChild isActive={pathname.startsWith("/admin")}>
                        <Link to="/admin" className="flex items-center gap-2">
                          <Shield className="h-4 w-4" /> <span>Admin</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            )}
          </SidebarContent>
          <SidebarFooter className="p-2">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === "/settings"}>
                  <Link to="/settings" className="flex items-center gap-2">
                    <Settings className="h-4 w-4" /> <span>Settings</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={() => { void signOut().then(() => navigate({ to: "/" })); }}>
                  <LogOut className="h-4 w-4" /> <span>Log out</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>

        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 border-b border-white/5 backdrop-blur-xl bg-background/60 flex items-center justify-between px-4 sticky top-0 z-30">
            <div className="flex items-center gap-2">
              <SidebarTrigger />
              <span className="text-xs text-muted-foreground hidden sm:inline">
                Tier: <span className="text-foreground font-medium">{profile?.tier ?? "none"}</span>
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="hidden sm:inline">{profile?.display_name ?? user.email}</span>
            </div>
          </header>
          <main className="flex-1 min-w-0">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
