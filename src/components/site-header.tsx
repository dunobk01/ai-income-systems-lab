import { Link, useRouterState } from "@tanstack/react-router";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "./logo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";

const nav = [
  { label: "Curriculum", to: "/curriculum" as const },
  { label: "Tool Stack", to: "/tools" as const },
  { label: "Free Tools", to: "/free-tools" as const, badge: "New" },
  { label: "The Lab", to: "/thelab" as const, badge: "New" },
  { label: "Blog", to: "/blog" as const },
  { label: "Guides", to: "/guides" as const },
  { label: "Newsletter", to: "/newsletter" as const },
  { label: "Pricing", to: "/pricing" as const },
];

export const MemberNavigationContext = createContext(false);

export function SiteHeader({ memberControls }: { memberControls?: ReactNode }) {
  const sharedNavigation = useContext(MemberNavigationContext);
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  useEffect(() => { setOpen(false); }, [pathname]);

  if (sharedNavigation && !memberControls) return null;

  return (
    <header className="sticky top-0 z-50">
      <div className="absolute inset-0 -z-10 backdrop-blur-xl bg-background/70 border-b border-white/5" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          {memberControls}
          <Logo />
        </div>
        <nav className={memberControls ? "hidden" : "hidden md:flex items-center gap-7 text-sm text-muted-foreground"}>
          {nav.map((item) => (
            <Link key={item.label} to={item.to} className="hover:text-foreground transition inline-flex items-center gap-1.5" activeProps={{ className: "text-foreground" }}>
              {item.label}
              {"badge" in item && item.badge && (
                <span className="rounded-full px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-background" style={{ background: "var(--gradient-brand)" }}>
                  {item.badge}
                </span>
              )}
            </Link>
          ))}
        </nav>
        <div className={memberControls ? "hidden" : "hidden md:flex items-center gap-2"}>
          {user ? (
            <Button asChild variant="brand" size="sm">
              <Link to="/dashboard">Dashboard</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to="/login" search={{ redirect: pathname }}>Log in</Link>
              </Button>
              <Button asChild variant="brand" size="sm">
                <Link to="/signup">Get Instant Access</Link>
              </Button>
            </>
          )}
        </div>
        <button
          className={`${memberControls ? "" : "md:hidden"} inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md hover:bg-white/5`}
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          aria-expanded={open}
          aria-controls="site-menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <div id="site-menu" className={`${memberControls ? "" : "md:hidden"} max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-white/5 bg-background/95 backdrop-blur-xl`}>
          <div className="px-4 py-4 flex flex-col gap-2">
            {nav.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setOpen(false)}
                className="py-2 text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5"
              >
                {item.label}
                {"badge" in item && item.badge && (
                  <span className="rounded-full px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-background" style={{ background: "var(--gradient-brand)" }}>
                    {item.badge}
                  </span>
                )}
              </Link>
            ))}
            <div className="flex gap-2 pt-2">
              {user ? (
                <Button asChild variant="brand" className="flex-1">
                  <Link to="/dashboard" onClick={() => setOpen(false)}>Dashboard</Link>
                </Button>
              ) : (
                <>
                  <Button asChild variant="outline" className="flex-1">
                    <Link to="/login" search={{ redirect: pathname }}>Log in</Link>
                  </Button>
                  <Button asChild variant="brand" className="flex-1">
                    <Link to="/signup">Sign up</Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
