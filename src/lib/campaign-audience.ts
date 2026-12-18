/**
 * Who an admin campaign goes to. Pure and browser-safe: the admin page uses it
 * for live counts, and the server runs it again at send time so the browser
 * never decides the recipient list.
 */

export type AudienceTier = "free" | "starter" | "builder" | "accelerator";
export type AudienceMode = "all" | "tiers" | "individuals";
export type AudienceSelection = { mode: AudienceMode; tiers: AudienceTier[]; emails: string[] };
export type AudiencePerson = { email: string; name: string | null; tier: string };
export type MailingStatus = "active" | "unsubscribed" | "unconfirmed" | "bounced" | "junk";
export type AudienceExcluded = { unsubscribed: number; bounced: number; unconfirmed: number; notOnList: number };
export type ResolvedAudience = { selected: number; recipients: AudiencePerson[]; excluded: AudienceExcluded };

export const AUDIENCE_TIERS: { id: AudienceTier; label: string }[] = [
  { id: "free", label: "Free" },
  { id: "starter", label: "Starter" },
  { id: "builder", label: "Builder" },
  { id: "accelerator", label: "Accelerator" },
];

const normalize = (email: string) => email.trim().toLowerCase();

/** Legacy plans are grouped with the current plan that gives the same access. */
export function audienceTier(tier: string): AudienceTier {
  if (tier === "starter" || tier === "monthly") return "starter";
  if (tier === "builder") return "builder";
  if (tier === "accelerator" || tier === "pro") return "accelerator";
  return "free";
}

export function parseAudience(value: unknown): AudienceSelection {
  const raw = (value ?? {}) as { mode?: unknown; tiers?: unknown; emails?: unknown };
  const mode: AudienceMode = raw.mode === "tiers" || raw.mode === "individuals" ? raw.mode : "all";
  const valid = new Set<string>(AUDIENCE_TIERS.map((t) => t.id));
  const tiers = Array.isArray(raw.tiers) ? (raw.tiers.filter((t) => typeof t === "string" && valid.has(t)) as AudienceTier[]) : [];
  const emails = Array.isArray(raw.emails) ? raw.emails.filter((e): e is string => typeof e === "string").map(normalize) : [];
  return { mode, tiers: [...new Set(tiers)], emails: [...new Set(emails)] };
}

/**
 * Only addresses that are active on the mailing list receive a campaign.
 * Unsubscribed, bounced, spam-reported, unconfirmed and unlisted addresses are
 * left out and counted, never re-activated.
 */
export function resolveAudience(
  people: AudiencePerson[],
  selection: AudienceSelection,
  statuses: Record<string, MailingStatus>,
  suppressed: string[] = [],
): ResolvedAudience {
  const blocked = new Set(suppressed.map(normalize));
  const wantedEmails = new Set(selection.emails.map(normalize));
  const wantedTiers = new Set(selection.tiers);
  const seen = new Set<string>();
  const recipients: AudiencePerson[] = [];
  const excluded: AudienceExcluded = { unsubscribed: 0, bounced: 0, unconfirmed: 0, notOnList: 0 };
  let selected = 0;

  for (const person of people) {
    const email = normalize(person.email);
    if (!email || seen.has(email)) continue;
    const chosen =
      selection.mode === "all" ? true :
      selection.mode === "tiers" ? wantedTiers.has(audienceTier(person.tier)) :
      wantedEmails.has(email);
    if (!chosen) continue;
    seen.add(email);
    selected += 1;
    const status = statuses[email];
    if (blocked.has(email) || status === "unsubscribed") excluded.unsubscribed += 1;
    else if (status === "bounced" || status === "junk") excluded.bounced += 1;
    else if (status === "unconfirmed") excluded.unconfirmed += 1;
    else if (status !== "active") excluded.notOnList += 1;
    else recipients.push({ ...person, email });
  }
  return { selected, recipients, excluded };
}

export function describeAudience(selection: AudienceSelection): string {
  if (selection.mode === "all") return "All subscribers";
  if (selection.mode === "tiers") {
    const names = AUDIENCE_TIERS.filter((t) => selection.tiers.includes(t.id)).map((t) => t.label);
    return names.length ? `${names.join(", ")} tier${names.length > 1 ? "s" : ""}` : "No tier chosen";
  }
  const n = selection.emails.length;
  return n === 1 ? (selection.emails[0] ?? "1 subscriber") : `${n} chosen subscribers`;
}
