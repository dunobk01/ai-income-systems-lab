import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { LayoutDashboard, BookOpen, Sparkles, Wrench, Workflow, Package, Megaphone, BarChart3, Settings, Shield, LogOut, Bot, Users, Trophy, MessageSquare } from "lucide-react";
import { useAuth, hasTier } from "@/lib/auth-context";
import { Logo } from "@/components/logo";
import { SiteHeader, MemberNavigationContext } from "@/components/site-header";
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, SidebarHeader, SidebarFooter, useSidebar } from "@/components/ui/sidebar";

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

export function MemberNavigation({ children }: { children: ReactNode }) {
  const { user, profile, isAdmin } = useAuth();
  const authenticatedRoute = useRouterState({ select: (s) => s.matches.some((match) => match.routeId === "/_authenticated") });
  const enabled = !!user && (isAdmin || hasTier(profile?.tier, "starter") || authenticatedRoute);
  // Keep the routed subtree at the same position while auth/profile loads.
  // Swapping wrappers here remounts pages and repeats their mount effects.
  return (
    <MemberNavigationContext.Provider value={enabled}>
      <SidebarProvider className={enabled ? undefined : "contents min-h-0"}>
        <MemberNavigationContent enabled={enabled}>{children}</MemberNavigationContent>
      </SidebarProvider>
    </MemberNavigationContext.Provider>
  );
}

function MemberNavigationContent({ children, enabled }: { children: ReactNode; enabled: boolean }) {
  const { user, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { setOpenMobile } = useSidebar();
  useEffect(() => { setOpenMobile(false); }, [pathname, setOpenMobile]);
  return (
    <div className={enabled ? "min-h-screen flex w-full bg-background" : "contents"}>
        {enabled && <Sidebar collapsible="icon">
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
                          <Link to={item.to} onClick={() => setOpenMobile(false)} className="flex items-center gap-2">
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
                        <Link to="/admin" onClick={() => setOpenMobile(false)} className="flex items-center gap-2">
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
                  <Link to="/settings" onClick={() => setOpenMobile(false)} className="flex items-center gap-2">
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
        </Sidebar>}

      <div className={enabled ? "flex-1 flex flex-col min-w-0" : "contents"}>
        {enabled && <SiteHeader memberControls={<SidebarTrigger className="h-10 w-10 shrink-0" aria-label="Toggle member menu" />} />}
        <div className={enabled ? "flex-1 min-w-0" : "contents"}>{children}</div>
      </div>
    </div>
  );
}
