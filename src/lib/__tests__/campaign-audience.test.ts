import { describe, expect, it } from "vitest";
import { resolveAudience, type AudiencePerson, type MailingStatus } from "../campaign-audience";
import { renderCampaignHtml, safeButtonUrl } from "../campaign-email";

const people: AudiencePerson[] = [
  { email: "free@example.com", name: "Fran", tier: "none" },
  { email: "starter@example.com", name: null, tier: "starter" },
  { email: "builder@example.com", name: null, tier: "builder" },
  { email: "accel@example.com", name: null, tier: "accelerator" },
  { email: "legacy@example.com", name: null, tier: "pro" },
  { email: "gone@example.com", name: null, tier: "none" },
  { email: "bounce@example.com", name: null, tier: "none" },
  { email: "pending@example.com", name: null, tier: "none" },
  { email: "nolist@example.com", name: null, tier: "builder" },
];
const statuses: Record<string, MailingStatus> = {
  "free@example.com": "active", "starter@example.com": "active", "builder@example.com": "active",
  "accel@example.com": "active", "legacy@example.com": "active", "gone@example.com": "unsubscribed",
  "bounce@example.com": "bounced", "pending@example.com": "unconfirmed",
};
const emails = (r: { recipients: AudiencePerson[] }) => r.recipients.map((p) => p.email).sort();

describe("campaign audience", () => {
  it("all subscribers means everyone who can still be emailed, and counts the rest", () => {
    const r = resolveAudience(people, { mode: "all", tiers: [], emails: [] }, statuses);
    expect(emails(r)).toEqual(["accel@example.com", "builder@example.com", "free@example.com", "legacy@example.com", "starter@example.com"]);
    expect(r.excluded).toEqual({ unsubscribed: 1, bounced: 1, unconfirmed: 1, notOnList: 1 });
    expect(r.selected).toBe(9);
  });

  it("a tier selection sends only to those tiers", () => {
    expect(emails(resolveAudience(people, { mode: "tiers", tiers: ["free"], emails: [] }, statuses))).toEqual(["free@example.com"]);
    expect(emails(resolveAudience(people, { mode: "tiers", tiers: ["starter", "accelerator"], emails: [] }, statuses)))
      .toEqual(["accel@example.com", "legacy@example.com", "starter@example.com"]);
    expect(resolveAudience(people, { mode: "tiers", tiers: [], emails: [] }, statuses).recipients).toEqual([]);
  });

  it("an individual selection sends only to the chosen people", () => {
    const r = resolveAudience(people, { mode: "individuals", tiers: [], emails: ["Builder@Example.com", "stranger@example.com"] }, statuses);
    expect(emails(r)).toEqual(["builder@example.com"]);
    expect(r.selected).toBe(1);
  });

  it("never emails someone who unsubscribed, even when chosen by name", () => {
    const chosen = resolveAudience(people, { mode: "individuals", tiers: [], emails: ["gone@example.com"] }, statuses);
    expect(chosen.recipients).toEqual([]);
    expect(chosen.excluded.unsubscribed).toBe(1);
    const locallyBlocked = resolveAudience(people, { mode: "all", tiers: [], emails: [] }, statuses, ["FREE@example.com"]);
    expect(emails(locallyBlocked)).not.toContain("free@example.com");
  });

  it("sends one email per address", () => {
    const twice = [...people, { email: " Free@Example.com ", name: null, tier: "none" }];
    const r = resolveAudience(twice, { mode: "tiers", tiers: ["free"], emails: [] }, statuses);
    expect(emails(r)).toEqual(["free@example.com"]);
  });
});

describe("campaign email", () => {
  it("shows what the admin typed as text, never as markup", () => {
    const html = renderCampaignHtml({ subject: "Hi", previewText: "", body: "<script>alert(1)</script>\n\nSecond" }, "https://x.test/r");
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });

  it("always carries an unsubscribe link and the reply button", () => {
    const html = renderCampaignHtml({ subject: "Hi", previewText: "", body: "Hello" }, "https://x.test/r");
    expect(html).toContain('href="{$unsubscribe}"');
    expect(html).toContain('href="https://x.test/r"');
    expect(html).toContain("Reply to Dustin");
  });

  it("only allows secure button links", () => {
    expect(safeButtonUrl("https://ai-income-systems.com/pricing")).toBe("https://ai-income-systems.com/pricing");
    expect(safeButtonUrl("javascript:alert(1)")).toBeNull();
    expect(safeButtonUrl("http://example.com")).toBeNull();
    const html = renderCampaignHtml({ subject: "Hi", previewText: "", body: "Hello", buttonLabel: "Go", buttonUrl: "javascript:alert(1)" }, "#");
    expect(html).not.toContain("javascript:");
  });
});
