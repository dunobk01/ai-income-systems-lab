/**
 * Server-only reads for admin campaigns: the site's subscribers (accounts and
 * email opt-ins) and locally recorded opt-outs. Callers verify the admin first.
 */
import { buildSubscriberOverview, type SubscriberAccount } from "./admin-subscriber-data";
import type { AudiencePerson } from "./campaign-audience";

export async function readCampaignPeople(): Promise<{ people: AudiencePerson[]; suppressed: string[] }> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const admin = supabaseAdmin as any;
  const users: any[] = [];
  for (let page = 1; page <= 20; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw new Error(error.message);
    users.push(...data.users);
    if (data.users.length < 1000) break;
  }
  const readAll = async (table: string, columns: string) => {
    const rows: any[] = [];
    for (let offset = 0; ; offset += 1000) {
      const result = await admin.from(table).select(columns).order("id").range(offset, offset + 999);
      if (result.error) throw new Error(result.error.message);
      rows.push(...(result.data ?? []));
      if ((result.data ?? []).length < 1000) return rows;
    }
  };
  const [profiles, leads, toolLeads, suppressed] = await Promise.all([
    readAll("profiles", "id, user_id, display_name, tier"),
    readAll("leads", "id, email, created_at, source, lead_magnet"),
    readAll("tool_leads", "id, email, created_at, tool_slug"),
    readAll("suppressed_emails", "id, email"),
  ]);
  const byUser = new Map(profiles.map((p: any) => [p.user_id, p]));
  const accounts: SubscriberAccount[] = users.map((u) => {
    const p: any = byUser.get(u.id);
    return {
      id: u.id, email: u.email ?? "", display_name: p?.display_name ?? null, tier: p?.tier ?? "none",
      is_admin: false, provider: u.app_metadata?.provider ?? "email", created_at: u.created_at,
      last_sign_in_at: u.last_sign_in_at ?? null,
    };
  });
  const people = buildSubscriberOverview(accounts, [...leads, ...toolLeads], null)
    .map((m) => ({ email: m.email, name: m.display_name, tier: m.tier }))
    .sort((a, b) => a.email.localeCompare(b.email));
  return { people, suppressed: suppressed.map((s: any) => String(s.email).trim().toLowerCase()) };
}
