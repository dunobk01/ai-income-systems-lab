import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Loader2, Mail, Trash2 } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import {
  AUDIENCE_TIERS, audienceTier, describeAudience, resolveAudience,
  type AudienceMode, type AudienceSelection, type AudienceTier,
} from "@/lib/campaign-audience";
import { renderCampaignHtml, safeButtonUrl } from "@/lib/campaign-email";
import {
  deleteCampaignDraft, getCampaignAudienceData, listCampaigns, saveCampaignDraft, sendCampaign, sendCampaignTest,
} from "@/lib/campaigns.functions";

export const Route = createFileRoute("/_authenticated/admin/campaigns")({
  head: () => ({ meta: [{ title: "Email campaigns — Admin" }, { name: "robots", content: "noindex" }] }),
  component: CampaignsPage,
});

type Campaign = Awaited<ReturnType<typeof listCampaigns>>[number];
type AudienceData = Awaited<ReturnType<typeof getCampaignAudienceData>>;

const field = "w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary";
const EMPTY: AudienceSelection = { mode: "all", tiers: [], emails: [] };
const STATUS_STYLE: Record<string, string> = {
  draft: "bg-white/10",
  sending: "bg-primary/20 text-primary",
  sent: "bg-emerald-500/15 text-emerald-300",
  failed: "bg-destructive/20 text-destructive",
};

function CampaignsPage() {
  const { isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const loadAudience = useServerFn(getCampaignAudienceData);
  const list = useServerFn(listCampaigns);
  const save = useServerFn(saveCampaignDraft);
  const remove = useServerFn(deleteCampaignDraft);
  const test = useServerFn(sendCampaignTest);
  const send = useServerFn(sendCampaign);

  const [data, setData] = useState<AudienceData | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [id, setId] = useState<string | null>(null);
  const [subject, setSubject] = useState("");
  const [previewText, setPreviewText] = useState("");
  const [body, setBody] = useState("");
  const [buttonLabel, setButtonLabel] = useState("");
  const [buttonUrl, setButtonUrl] = useState("");
  const [audience, setAudience] = useState<AudienceSelection>(EMPTY);
  const [query, setQuery] = useState("");
  const [testEmail, setTestEmail] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (!loading && !isAdmin) navigate({ to: "/dashboard" });
  }, [loading, isAdmin]);

  const refresh = () => list().then(setCampaigns).catch((e) => setLoadError(e?.message ?? "Failed to load"));
  useEffect(() => {
    if (!isAdmin) return;
    refresh();
    loadAudience()
      .then((d) => { setData(d); setTestEmail((v) => v || d.adminEmail); })
      .catch(() => setLoadError("Could not load your subscribers. Reload to try again."));
  }, [isAdmin]);

  const resolved = useMemo(
    () => (data ? resolveAudience(data.people, audience, data.statuses, data.suppressed) : null),
    [data, audience],
  );
  const matches = useMemo(() => {
    if (!data) return [];
    const q = query.trim().toLowerCase();
    return data.people
      .filter((p) => !q || p.email.includes(q) || (p.name ?? "").toLowerCase().includes(q))
      .slice(0, 50);
  }, [data, query]);
  const html = useMemo(
    () => renderCampaignHtml({ subject, previewText, body, buttonLabel, buttonUrl }, "#"),
    [subject, previewText, body, buttonLabel, buttonUrl],
  );

  function reset() {
    setId(null); setSubject(""); setPreviewText(""); setBody(""); setButtonLabel(""); setButtonUrl("");
    setAudience(EMPTY); setNote(null);
  }
  function edit(c: Campaign) {
    setId(c.id); setSubject(c.subject); setPreviewText(c.preview_text); setBody(c.body);
    setButtonLabel(c.button_label ?? ""); setButtonUrl(c.button_url ?? ""); setAudience(c.audience); setNote(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  const setMode = (mode: AudienceMode) => setAudience((a) => ({ ...a, mode }));
  const toggleTier = (tier: AudienceTier) =>
    setAudience((a) => ({ ...a, tiers: a.tiers.includes(tier) ? a.tiers.filter((t) => t !== tier) : [...a.tiers, tier] }));
  const toggleEmail = (email: string) =>
    setAudience((a) => ({ ...a, emails: a.emails.includes(email) ? a.emails.filter((e) => e !== email) : [...a.emails, email] }));

  function invalid(): string | null {
    if (!subject.trim()) return "Add a subject.";
    if (!body.trim()) return "Write a message.";
    if (buttonLabel.trim() && !safeButtonUrl(buttonUrl)) return "The button link must start with https://";
    return null;
  }

  async function persist(): Promise<string | null> {
    const problem = invalid();
    if (problem) { setNote({ ok: false, text: problem }); return null; }
    const r = await save({ data: { ...(id ? { id } : {}), subject, previewText, body, buttonLabel, buttonUrl, audience } });
    setId(r.id);
    return r.id;
  }

  async function run(kind: string, action: () => Promise<void>) {
    if (busy) return;
    setBusy(kind);
    setNote(null);
    try {
      await action();
    } catch (e) {
      setNote({ ok: false, text: e instanceof Error ? e.message : "Something went wrong." });
    } finally {
      setBusy(null);
      refresh();
    }
  }

  const saveDraft = () => run("save", async () => {
    if (await persist()) setNote({ ok: true, text: "Draft saved." });
  });
  const sendTest = () => run("test", async () => {
    const saved = await persist();
    if (!saved) return;
    const r = await test({ data: { id: saved, email: testEmail } });
    setNote({ ok: r.ok, text: r.message });
  });
  const sendNow = () => run("send", async () => {
    const count = resolved?.recipients.length ?? 0;
    if (count === 0) { setNote({ ok: false, text: "Nobody in this audience can receive email right now." }); return; }
    if (invalid()) { setNote({ ok: false, text: invalid() ?? "" }); return; }
    if (!confirm(`Send "${subject.trim()}" to ${count} ${count === 1 ? "person" : "people"} now? This cannot be undone.`)) return;
    const saved = await persist();
    if (!saved) return;
    const r = await send({ data: { id: saved } });
    setNote({ ok: r.ok, text: r.message });
    if (r.ok) { setId(null); setSubject(""); setPreviewText(""); setBody(""); setButtonLabel(""); setButtonUrl(""); setAudience(EMPTY); }
  });
  const removeDraft = (c: Campaign) => run("delete", async () => {
    if (!confirm("Delete this draft?")) return;
    await remove({ data: { id: c.id } });
    if (id === c.id) reset();
  });

  if (!isAdmin) return null;
  const count = resolved?.recipients.length ?? 0;
  const ex = resolved?.excluded;
  const leftOut = ex ? ex.unsubscribed + ex.bounced + ex.unconfirmed + ex.notOnList : 0;

  return (
    <div className="p-4 sm:p-6 lg:p-10 max-w-6xl">
      <Link to="/admin" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Admin
      </Link>
      <h1 className="mt-2 text-3xl font-black tracking-tight flex items-center gap-2"><Mail className="h-7 w-7" /> Email campaigns</h1>
      <p className="text-sm text-muted-foreground mt-1">
        Write an email, choose who gets it, and send. Replies arrive in your <Link to="/admin/inbox" className="underline">Inbox</Link>.
      </p>
      {loadError && <p className="mt-4 text-sm text-destructive" role="alert">{loadError}</p>}

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="glass rounded-2xl p-4 sm:p-5 space-y-4 min-w-0" aria-label="Write campaign">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold">{id ? "Edit draft" : "New campaign"}</h2>
            {id && <button type="button" onClick={reset} className="text-sm text-muted-foreground hover:text-foreground underline">Start new</button>}
          </div>
          <label className="block text-sm">
            <span className="mb-1 block text-muted-foreground">Subject</span>
            <input value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={150} className={field} />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-muted-foreground">Preview line (shown next to the subject in the inbox)</span>
            <input value={previewText} onChange={(e) => setPreviewText(e.target.value)} maxLength={200} className={field} />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-muted-foreground">Message (leave a blank line between paragraphs)</span>
            <textarea rows={10} value={body} onChange={(e) => setBody(e.target.value)} maxLength={20000} className={field} />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="mb-1 block text-muted-foreground">Button text (optional)</span>
              <input value={buttonLabel} onChange={(e) => setButtonLabel(e.target.value)} maxLength={60} className={field} />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-muted-foreground">Button link</span>
              <input value={buttonUrl} onChange={(e) => setButtonUrl(e.target.value)} maxLength={500} placeholder="https://" inputMode="url" className={field} />
            </label>
          </div>

          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold">Send to</legend>
            <div className="flex flex-wrap gap-2">
              {([["all", "All subscribers"], ["tiers", "By tier"], ["individuals", "Choose people"]] as const).map(([mode, label]) => (
                <label key={mode} className={`cursor-pointer rounded-xl border px-3 py-2 text-sm ${audience.mode === mode ? "border-primary/60 bg-primary/15" : "border-white/10 bg-white/5"}`}>
                  <input type="radio" name="audience" className="sr-only" checked={audience.mode === mode} onChange={() => setMode(mode)} />
                  {label}
                </label>
              ))}
            </div>
            {audience.mode === "tiers" && (
              <div className="flex flex-wrap gap-2">
                {AUDIENCE_TIERS.map((t) => {
                  const total = data?.people.filter((p) => audienceTier(p.tier) === t.id).length;
                  return (
                    <label key={t.id} className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm">
                      <input type="checkbox" checked={audience.tiers.includes(t.id)} onChange={() => toggleTier(t.id)} />
                      {t.label}{total !== undefined && <span className="text-muted-foreground">({total})</span>}
                    </label>
                  );
                })}
              </div>
            )}
            {audience.mode === "individuals" && (
              <div>
                <label className="block text-sm">
                  <span className="sr-only">Search subscribers</span>
                  <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or email" className={field} />
                </label>
                <ul className="mt-2 max-h-56 overflow-y-auto rounded-xl border border-white/10 divide-y divide-white/5">
                  {matches.map((p) => {
                    const status = data?.statuses[p.email];
                    return (
                      <li key={p.email}>
                        <label className="flex items-center gap-2 px-3 py-2 text-sm">
                          <input type="checkbox" checked={audience.emails.includes(p.email)} onChange={() => toggleEmail(p.email)} />
                          <span className="min-w-0 flex-1 truncate">{p.name ? `${p.name} · ` : ""}{p.email}</span>
                          <span className="shrink-0 text-xs text-muted-foreground">
                            {AUDIENCE_TIERS.find((t) => t.id === audienceTier(p.tier))?.label}{status !== "active" ? " · can't email" : ""}
                          </span>
                        </label>
                      </li>
                    );
                  })}
                  {data && matches.length === 0 && <li className="px-3 py-2 text-sm text-muted-foreground">No subscribers found.</li>}
                </ul>
                <p className="mt-1 text-xs text-muted-foreground">{audience.emails.length} chosen</p>
              </div>
            )}
            <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm" role="status">
              {!resolved ? (
                <span className="inline-flex items-center gap-2 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Counting subscribers…</span>
              ) : (
                <>
                  <p><strong data-testid="recipient-count">{count}</strong> {count === 1 ? "person" : "people"} will receive this.</p>
                  {leftOut > 0 && ex && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {leftOut} left out:
                      {[
                        ex.unsubscribed && `${ex.unsubscribed} unsubscribed`,
                        ex.bounced && `${ex.bounced} bounced or reported spam`,
                        ex.unconfirmed && `${ex.unconfirmed} not confirmed`,
                        ex.notOnList && `${ex.notOnList} not on your mailing list`,
                      ].filter(Boolean).map((t) => ` ${t}`).join(",")}.
                    </p>
                  )}
                </>
              )}
            </div>
          </fieldset>

          <div className="space-y-3 border-t border-white/10 pt-4">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 items-end">
              <label className="block text-sm min-w-0">
                <span className="mb-1 block text-muted-foreground">Send a test to</span>
                <input type="email" value={testEmail} onChange={(e) => setTestEmail(e.target.value)} maxLength={255} className={field} />
              </label>
              <Button type="button" variant="outline" onClick={sendTest} disabled={!!busy || !testEmail.trim()}>
                {busy === "test" ? "Sending…" : "Send test"}
              </Button>
            </div>
            {note && <p className={`text-sm ${note.ok ? "text-emerald-300" : "text-destructive"}`} role={note.ok ? "status" : "alert"}>{note.text}</p>}
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={saveDraft} disabled={!!busy}>{busy === "save" ? "Saving…" : "Save draft"}</Button>
              <Button type="button" variant="brand" onClick={sendNow} disabled={!!busy || !resolved || count === 0}>
                {busy === "send" ? "Sending…" : `Send to ${count} ${count === 1 ? "person" : "people"}`}
              </Button>
            </div>
          </div>
        </section>

        <section className="min-w-0" aria-label="Preview">
          <h2 className="text-lg font-bold mb-2">Preview</h2>
          <p className="text-sm text-muted-foreground mb-2 break-words">Subject: {subject || "—"}</p>
          <iframe title="Email preview" sandbox="" srcDoc={html} className="w-full h-[640px] rounded-2xl border border-white/10 bg-white" />
        </section>
      </div>

      <section className="mt-10" aria-label="Campaign history">
        <h2 className="text-lg font-bold">History</h2>
        {campaigns === null ? (
          <Loader2 className="mt-3 h-5 w-5 animate-spin" />
        ) : campaigns.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No campaigns yet.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {campaigns.map((c) => (
              <li key={c.id} className="rounded-xl border border-white/10 p-3">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 items-start">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{c.subject}</p>
                    <p className="text-xs text-muted-foreground">
                      {describeAudience(c.audience)} · {new Date(c.sent_at ?? c.created_at).toLocaleString()}
                      {c.status === "sent" && ` · sent to ${c.recipient_count}`}
                      {c.status === "sent" && ` · ${c.replies} ${c.replies === 1 ? "reply" : "replies"}`}
                    </p>
                    {c.last_error && c.status !== "sent" && <p className="text-xs text-destructive mt-1">{c.last_error}</p>}
                  </div>
                  <span className={`shrink-0 text-[10px] uppercase rounded-full px-2 py-0.5 ${STATUS_STYLE[c.status] ?? ""}`}>{c.status}</span>
                </div>
                {c.status === "draft" && (
                  <div className="mt-2 flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => edit(c)}>Edit</Button>
                    <Button size="sm" variant="ghost" onClick={() => removeDraft(c)} aria-label={`Delete draft ${c.subject}`}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
