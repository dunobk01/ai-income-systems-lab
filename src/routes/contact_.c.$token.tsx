import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { getCampaignReplyInfo, submitCampaignReply } from "@/lib/contact.functions";

export const Route = createFileRoute("/contact_/c/$token")({
  validateSearch: (search: Record<string, unknown>): { email?: string } => {
    const raw = search["email"];
    // A "+" in an address arrives as a space once the link is decoded.
    const email = typeof raw === "string" ? raw.trim().replace(/ /g, "+").slice(0, 255) : "";
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? { email } : {};
  },
  head: () => ({
    meta: [
      { title: "Reply to Dustin — AI Income Systems Lab" },
      { name: "description", content: "Send a reply to an email from AI Income Systems Lab." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Reply to Dustin — AI Income Systems Lab" },
      { property: "og:description", content: "Send a reply to an email from AI Income Systems Lab." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CampaignReplyPage,
});

type Info = Awaited<ReturnType<typeof getCampaignReplyInfo>>;
const field = "w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary";

function CampaignReplyPage() {
  const { token } = Route.useParams();
  const search = Route.useSearch();
  const load = useServerFn(getCampaignReplyInfo);
  const submit = useServerFn(submitCampaignReply);
  const [info, setInfo] = useState<Info | undefined>(undefined);
  const [name, setName] = useState("");
  const [email, setEmail] = useState(search.email ?? "");
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    load({ data: { token } }).then(setInfo).catch(() => setInfo(null));
  }, [token]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (sending) return;
    setError(null);
    if (!name.trim()) return setError("Please add your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("Enter a valid email.");
    if (message.trim().length < 10) return setError("Your reply must be at least 10 characters.");
    setSending(true);
    try {
      await submit({ data: { token, name, email, message, company } });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error && !err.message.startsWith("[") ? err.message : "Could not send your reply. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 sm:px-6 py-16">
        {info === undefined ? (
          <Loader2 className="h-6 w-6 animate-spin mx-auto" aria-label="Loading" />
        ) : info === null ? (
          <p className="text-center text-muted-foreground">This reply link is invalid or has expired.</p>
        ) : done ? (
          <div className="glass rounded-2xl p-8 text-center" role="status">
            <h1 className="text-2xl font-black tracking-tight">Reply sent</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Thanks — Dustin reads every reply. We emailed you a link to this conversation, and his answer will arrive by email.
            </p>
          </div>
        ) : (
          <>
            <p className="text-xs uppercase tracking-widest text-primary">Reply to Dustin</p>
            <h1 className="mt-1 text-2xl font-black tracking-tight break-words">Re: {info.subject}</h1>
            <form onSubmit={send} className="mt-6 space-y-4" noValidate>
              <label className="block text-sm">
                <span className="mb-1 block text-muted-foreground">Your name</span>
                <input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} autoComplete="name" className={field} />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block text-muted-foreground">Your email</span>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} autoComplete="email" className={field} />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block text-muted-foreground">Your reply</span>
                <textarea rows={6} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={5000} className={field} />
              </label>
              <input type="text" value={company} onChange={(e) => setCompany(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
              {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
              <Button type="submit" variant="brand" disabled={sending}>{sending ? "Sending…" : "Send reply"}</Button>
            </form>
          </>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
