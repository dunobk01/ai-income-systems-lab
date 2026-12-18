/**
 * Server-only MailerLite calls for admin campaigns. Reads MAILERLITE_API_KEY;
 * never imported from client code. Campaign sends are marketing email, which
 * the site's own app-email service does not carry.
 */
import type { MailingStatus } from "./campaign-audience";

const ML_BASE = "https://connect.mailerlite.com/api";
export const CAMPAIGN_FROM = "support@ai-income-systems.com";
export const CAMPAIGN_FROM_NAME = "Dustin at AI Income Systems Lab";
export const CAMPAIGN_REPLY_TO = "aiincomesystemslab@gmail.com";
const STATUSES: MailingStatus[] = ["active", "unsubscribed", "unconfirmed", "bounced", "junk"];

export class CampaignProviderError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

function apiKey(): string {
  const key = process.env["MAILERLITE_API_KEY"];
  if (!key) throw new CampaignProviderError("The mailing list is not connected.", 500);
  return key;
}

async function call(path: string, init: { method?: string; body?: unknown } = {}): Promise<any> {
  let last = 0;
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(`${ML_BASE}${path}`, {
      method: init.method ?? "GET",
      headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: `Bearer ${apiKey()}` },
      ...(init.body === undefined ? {} : { body: JSON.stringify(init.body) }),
    });
    if (res.ok) return res.status === 204 ? null : res.json().catch(() => null);
    last = res.status;
    const text = (await res.text()).slice(0, 300);
    if (res.status === 429 && attempt < 2) {
      const wait = Math.min(Number(res.headers.get("retry-after")) || 2, 10);
      await new Promise((r) => setTimeout(r, wait * 1000));
      continue;
    }
    console.error(`[campaigns] MailerLite ${init.method ?? "GET"} ${path} failed [${res.status}]: ${text}`);
    throw new CampaignProviderError(`The mailing list refused the request (${res.status}).`, res.status);
  }
  throw new CampaignProviderError(`The mailing list refused the request (${last}).`, last);
}

/** Every address on the mailing list with its status and id. */
export async function readMailingList(): Promise<{ statuses: Record<string, MailingStatus>; ids: Record<string, string> }> {
  const statuses: Record<string, MailingStatus> = {};
  const ids: Record<string, string> = {};
  for (const status of STATUSES) {
    let cursor: string | null = null;
    for (let page = 0; page < 100; page++) {
      const query: string = `/subscribers?filter[status]=${status}&limit=1000${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`;
      const body = await call(query);
      for (const s of (body?.data ?? []) as Array<{ id: string; email: string }>) {
        const email = s.email.trim().toLowerCase();
        statuses[email] = status;
        ids[email] = s.id;
      }
      cursor = body?.meta?.next_cursor ?? null;
      if (!cursor) break;
    }
  }
  return { statuses, ids };
}

export async function createGroup(name: string): Promise<string> {
  const body = await call("/groups", { method: "POST", body: { name: name.slice(0, 250) } });
  const id = body?.data?.id;
  if (!id) throw new CampaignProviderError("The mailing list did not create the audience.", 502);
  return String(id);
}

export async function findOrCreateGroup(name: string): Promise<string> {
  const body = await call("/groups?limit=200");
  const found = ((body?.data ?? []) as Array<{ id: string; name: string }>).find((g) => g.name === name);
  return found ? String(found.id) : createGroup(name);
}

/** Adds to a group without touching the subscriber's other groups. */
export async function assignToGroup(subscriberIds: string[], groupId: string): Promise<void> {
  for (let i = 0; i < subscriberIds.length; i += 5) {
    await Promise.all(
      subscriberIds.slice(i, i + 5).map((id) => call(`/subscribers/${id}/groups/${groupId}`, { method: "POST" })),
    );
  }
}

/** The admin's own address, for test sends. Never changes an existing status. */
export async function ensureSubscriber(email: string): Promise<{ id: string | null; status: string }> {
  try {
    const body = await call("/subscribers", { method: "POST", body: { email } });
    if (!body?.data?.id) throw new CampaignProviderError("The mailing list did not accept the address.", 502);
    return { id: String(body.data.id), status: String(body.data.status ?? "unknown") };
  } catch (err) {
    // The list refuses to re-add someone who unsubscribed; that choice stands.
    if (err instanceof CampaignProviderError && err.status === 422) return { id: null, status: "unsubscribed" };
    throw err;
  }
}

export async function createCampaign(input: { name: string; subject: string; html: string; groupId: string }): Promise<string> {
  const body = await call("/campaigns", {
    method: "POST",
    body: {
      name: input.name.slice(0, 250),
      type: "regular",
      emails: [{ subject: input.subject, from_name: CAMPAIGN_FROM_NAME, from: CAMPAIGN_FROM, reply_to: CAMPAIGN_REPLY_TO, content: input.html }],
      groups: [input.groupId],
    },
  });
  const id = body?.data?.id;
  if (!id) throw new CampaignProviderError("The mailing list did not create the campaign.", 502);
  return String(id);
}

export async function sendCampaignNow(campaignId: string): Promise<void> {
  await call(`/campaigns/${campaignId}/schedule`, { method: "POST", body: { delivery: "instant" } });
}
