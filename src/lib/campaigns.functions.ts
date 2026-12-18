import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { parseAudience, resolveAudience, type AudienceExcluded } from "./campaign-audience";
import { campaignReplyUrl, renderCampaignHtml, safeButtonUrl } from "./campaign-email";

/**
 * Admin email campaigns. Every function checks the admin role on the server.
 * The recipient list is always worked out on the server at send time, from
 * the saved audience choice, never taken from the browser.
 */

async function assertAdmin(supabase: any, userId: string) {
  const { data } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (!data) throw new Error("Forbidden");
}

const clean = (s: string) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim();

const draftSchema = z.object({
  id: z.string().uuid().optional(),
  subject: z.string().transform(clean).pipe(z.string().min(1, "Add a subject").max(150)),
  previewText: z.string().transform(clean).pipe(z.string().max(200)),
  body: z.string().transform(clean).pipe(z.string().min(1, "Write a message").max(20000)),
  buttonLabel: z.string().transform(clean).pipe(z.string().max(60)),
  buttonUrl: z.string().trim().max(500),
  audience: z.unknown(),
});

const COLUMNS = "id, subject, preview_text, body, button_label, button_url, audience, status, recipient_count, excluded, last_error, created_at, sent_at";

/** Subscribers and their mailing-list status, for the audience picker. */
export const getCampaignAudienceData = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { readCampaignPeople } = await import("./campaign-data.server");
    const { readMailingList } = await import("./campaign-mailerlite.server");
    const [{ people, suppressed }, list] = await Promise.all([readCampaignPeople(), readMailingList()]);
    const email = typeof context.claims?.["email"] === "string" ? (context.claims["email"] as string) : "";
    return { people, suppressed, statuses: list.statuses, adminEmail: email };
  });

export const listCampaigns = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { data, error } = await context.supabase
      .from("email_campaigns").select(COLUMNS).order("created_at", { ascending: false }).limit(200);
    if (error) throw new Error(error.message);
    const { data: replies } = await context.supabase
      .from("contact_messages").select("campaign_id").not("campaign_id", "is", null).limit(5000);
    const counts: Record<string, number> = {};
    for (const r of replies ?? []) if (r.campaign_id) counts[r.campaign_id] = (counts[r.campaign_id] ?? 0) + 1;
    return (data ?? []).map((c) => ({
      ...c,
      audience: parseAudience(c.audience),
      excluded: (c.excluded ?? {}) as Partial<AudienceExcluded>,
      replies: counts[c.id] ?? 0,
    }));
  });

export const saveCampaignDraft = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => draftSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    if (data.buttonLabel && !safeButtonUrl(data.buttonUrl)) throw new Error("The button link must start with https://");
    const row = {
      subject: data.subject, preview_text: data.previewText, body: data.body,
      button_label: data.buttonLabel || null, button_url: safeButtonUrl(data.buttonUrl),
      audience: parseAudience(data.audience), updated_at: new Date().toISOString(),
    };
    if (data.id) {
      const { data: saved, error } = await context.supabase
        .from("email_campaigns").update(row).eq("id", data.id).eq("status", "draft").select("id").maybeSingle();
      if (error) throw new Error(error.message);
      if (!saved) throw new Error("This campaign was already sent and can no longer be edited.");
      return { id: saved.id };
    }
    const { data: created, error } = await context.supabase
      .from("email_campaigns").insert({ ...row, created_by: context.userId }).select("id").single();
    if (error) throw new Error(error.message);
    return { id: created.id };
  });

export const deleteCampaignDraft = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => ({ id: z.string().uuid().parse(input.id) }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase.from("email_campaigns").delete().eq("id", data.id).eq("status", "draft");
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });

function content(c: { subject: string; preview_text: string; body: string; button_label: string | null; button_url: string | null }) {
  return { subject: c.subject, previewText: c.preview_text, body: c.body, buttonLabel: c.button_label, buttonUrl: c.button_url };
}

/** Sends the saved draft to one address the admin names, marked as a test. */
export const sendCampaignTest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string; email: string }) => ({
    id: z.string().uuid().parse(input.id),
    email: z.string().trim().toLowerCase().email("Enter a valid email").max(255).parse(input.email),
  }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { data: c, error } = await context.supabase
      .from("email_campaigns").select("subject, preview_text, body, button_label, button_url, reply_token").eq("id", data.id).single();
    if (error || !c) throw new Error("Campaign not found");
    const ml = await import("./campaign-mailerlite.server");
    try {
      const me = await ml.ensureSubscriber(data.email);
      if (!me.id || me.status !== "active") {
        return { ok: false as const, message: `${data.email} is ${me.status} on your mailing list, so a test cannot reach it. Use another address.` };
      }
      const groupId = await ml.findOrCreateGroup(`Admin test · ${data.email}`);
      await ml.assignToGroup([me.id], groupId);
      const html = renderCampaignHtml(content(c), campaignReplyUrl(c.reply_token));
      const id = await ml.createCampaign({ name: `[Test] ${c.subject}`, subject: `[Test] ${c.subject}`, html, groupId });
      await ml.sendCampaignNow(id);
      return { ok: true as const, message: `Test sent to ${data.email}. It can take a minute to arrive.` };
    } catch (err) {
      console.error("[campaigns] test send failed", err);
      return { ok: false as const, message: err instanceof ml.CampaignProviderError ? err.message : "The test could not be sent." };
    }
  });

/** Sends a draft once. The draft is claimed first, so a second click or a retry cannot send it again. */
export const sendCampaign = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => ({ id: z.string().uuid().parse(input.id) }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: c, error } = await supabaseAdmin
      .from("email_campaigns")
      .update({ status: "sending", last_error: null, updated_at: new Date().toISOString() })
      .eq("id", data.id).eq("status", "draft")
      .select("id, subject, preview_text, body, button_label, button_url, audience, reply_token")
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!c) return { ok: false as const, message: "This campaign is already sending or was already sent." };

    const release = async (message: string) => {
      await supabaseAdmin.from("email_campaigns").update({ status: "draft", last_error: message }).eq("id", c.id).eq("status", "sending");
      return { ok: false as const, message };
    };

    const ml = await import("./campaign-mailerlite.server");
    let providerId: string;
    let groupId: string;
    let audience;
    try {
      const { readCampaignPeople } = await import("./campaign-data.server");
      const [{ people, suppressed }, list] = await Promise.all([readCampaignPeople(), ml.readMailingList()]);
      audience = resolveAudience(people, parseAudience(c.audience), list.statuses, suppressed);
      if (audience.recipients.length === 0) return await release("Nobody in this audience can receive email right now.");
      const ids = audience.recipients.map((r) => list.ids[r.email]).filter((id): id is string => !!id);
      if (ids.length !== audience.recipients.length) return await release("The mailing list changed while sending. Please try again.");
      groupId = await ml.createGroup(`Admin send ${new Date().toISOString().slice(0, 16).replace("T", " ")} ${c.subject.slice(0, 60)}`);
      await ml.assignToGroup(ids, groupId);
      providerId = await ml.createCampaign({
        name: `Admin: ${c.subject}`, subject: c.subject, groupId,
        html: renderCampaignHtml(content(c), campaignReplyUrl(c.reply_token)),
      });
    } catch (err) {
      console.error("[campaigns] send preparation failed", err);
      return await release(err instanceof ml.CampaignProviderError ? err.message : "The campaign could not be prepared. Nothing was sent.");
    }

    try {
      await ml.sendCampaignNow(providerId);
    } catch (err) {
      console.error("[campaigns] send failed", err);
      if (err instanceof ml.CampaignProviderError) return await release(`${err.message} Nothing was sent.`);
      // No answer from the mailing list: it may or may not have gone out, so never allow a blind resend.
      const message = "The mailing list did not confirm the send. Check before sending again.";
      await supabaseAdmin.from("email_campaigns")
        .update({ status: "failed", last_error: message, mailerlite_campaign_id: providerId, mailerlite_group_id: groupId })
        .eq("id", c.id);
      return { ok: false as const, message };
    }

    const { error: doneError } = await supabaseAdmin.from("email_campaigns").update({
      status: "sent", sent_at: new Date().toISOString(), recipient_count: audience.recipients.length,
      excluded: audience.excluded, mailerlite_campaign_id: providerId, mailerlite_group_id: groupId,
    }).eq("id", c.id);
    if (doneError) console.error("[campaigns] sent but could not record", doneError.message);
    for (let i = 0; i < audience.recipients.length; i += 500) {
      const { error: e } = await supabaseAdmin.from("email_campaign_recipients")
        .upsert(audience.recipients.slice(i, i + 500).map((r) => ({ campaign_id: c.id, email: r.email })), { onConflict: "campaign_id,email", ignoreDuplicates: true });
      if (e) console.error("[campaigns] recipient record failed", e.message);
    }
    return { ok: true as const, message: `Sent to ${audience.recipients.length} ${audience.recipients.length === 1 ? "person" : "people"}.`, sent: audience.recipients.length };
  });
