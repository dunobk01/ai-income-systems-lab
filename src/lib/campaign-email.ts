/**
 * Renders an admin campaign to email HTML. Pure and browser-safe so the admin
 * preview shows exactly what is sent. Everything the admin types is escaped;
 * only the layout below is HTML.
 */

export const CAMPAIGN_SITE_URL = "https://ai-income-systems.com";

export type CampaignContent = {
  subject: string;
  previewText: string;
  body: string;
  buttonLabel?: string | null;
  buttonUrl?: string | null;
};

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/** Buttons may only point at secure web addresses. */
export function safeButtonUrl(url: string | null | undefined): string | null {
  const value = (url ?? "").trim();
  if (!value) return null;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" ? parsed.toString() : null;
  } catch {
    return null;
  }
}

/** The reply page for a campaign; the mailing service fills in the reader's address. */
export function campaignReplyUrl(token: string, withRecipient = true): string {
  return `${CAMPAIGN_SITE_URL}/contact/c/${token}${withRecipient ? "?email={$email}" : ""}`;
}

function paragraphs(body: string): string {
  return body
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const html = escapeHtml(block)
        .replace(/(https:\/\/[^\s<]+[^\s<.,;:!?)])/g, '<a href="$1" style="color:#8a6d12;">$1</a>')
        .replace(/\n/g, "<br>");
      return `<p style="margin:0 0 16px;font-size:16px;line-height:1.65;color:#222222;">${html}</p>`;
    })
    .join("\n");
}

export function renderCampaignHtml(content: CampaignContent, replyUrl: string): string {
  const buttonUrl = safeButtonUrl(content.buttonUrl);
  const buttonLabel = (content.buttonLabel ?? "").trim();
  const button = buttonUrl && buttonLabel
    ? `<p style="margin:8px 0 24px;"><a href="${escapeHtml(buttonUrl)}" style="display:inline-block;background:#d1b448;color:#151516;font-weight:700;font-size:16px;text-decoration:none;padding:13px 24px;border-radius:10px;">${escapeHtml(buttonLabel)}</a></p>`
    : "";
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(content.subject)}</title>
</head>
<body style="margin:0;padding:0;background:#ffffff;font-family:Arial,Helvetica,sans-serif;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(content.previewText)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">
<tr><td style="background:#151516;border-radius:14px 14px 0 0;padding:20px 28px;">
<span style="color:#d1b448;font-size:13px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">AI Income Systems Lab</span>
</td></tr>
<tr><td style="border:1px solid #e8e4d6;border-top:0;border-radius:0 0 14px 14px;padding:28px;">
${paragraphs(content.body)}
${button}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #eeeeee;margin-top:8px;">
<tr><td style="padding-top:18px;">
<p style="margin:0 0 10px;font-size:14px;line-height:1.6;color:#555555;">Have a question or want to tell me how it's going? Your reply comes straight to me.</p>
<a href="${escapeHtml(replyUrl)}" style="display:inline-block;border:1px solid #151516;color:#151516;font-weight:700;font-size:14px;text-decoration:none;padding:10px 18px;border-radius:10px;">Reply to Dustin</a>
</td></tr>
</table>
</td></tr>
<tr><td style="padding:18px 8px;text-align:center;font-size:12px;line-height:1.6;color:#777777;">
You are receiving this because you joined AI Income Systems Lab.<br>
<a href="{$unsubscribe}" style="color:#777777;">Unsubscribe</a>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}
