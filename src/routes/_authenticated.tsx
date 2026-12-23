import { Outlet, createFileRoute, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { useAuth } from "@/lib/auth-context";
import { RETURNING_MEMBER_KEY, signedOutDestination } from "@/lib/auth-redirect";

export const Route = createFileRoute("/_authenticated")({
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const { user, loading } = useAuth();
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

  return <main className="flex-1 min-w-0"><Outlet /></main>;
}
