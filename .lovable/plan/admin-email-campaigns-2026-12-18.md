# Admin email campaigns

Yes, this is possible. The plan adds an "Email" section to your admin area where you write a campaign, pick who gets it, preview it, and send it. Replies come back into the admin inbox you already have.

## What you will be able to do

1. Open Admin → Email and write a campaign: subject, preview line, message, and an optional button with a link.
2. Choose the audience:
   - All subscribers
   - One or more tiers: Free, Starter, Builder, Accelerator
   - One or more individual subscribers, found by searching name or email
3. See exactly how many people will receive it before sending, and how many were left out and why (unsubscribed, bounced, never opted in).
4. Send a test to your own address first.
5. Confirm and send. A campaign cannot be sent twice by accident.
6. See a history of past campaigns: date, audience, number sent, and the replies each one received.

## How replies reach you

Emails sent to your site's address cannot be delivered into the admin page directly. So each campaign carries a "Reply to Dustin" button. It opens a short reply page on your site, already tied to that subscriber and that campaign. Their message appears in Admin → Inbox, labeled with the campaign name, and you answer from there as you do today. The subscriber gets your answer by email with a link back to the conversation.

If someone replies with their email app's Reply button instead, that message goes to the reply address on the campaign (your own mailbox), so nothing is lost.

## Who can be emailed

Campaigns go only to people who agreed to receive email and are still subscribed. Unsubscribes and bounces are respected automatically, and every campaign includes an unsubscribe link. Members who never opted in to email are left out and counted separately.

## How it is sent

Campaigns are sent through your MailerLite account, which the site already uses for your list. The site's built-in email is reserved for one-to-one notices (confirmations, inbox replies) and does not allow promotional campaigns; sending them that way would hurt delivery of your important emails. You never need to open MailerLite: everything happens in the admin page.

## Build order

1. Confirm on a test campaign that MailerLite accepts a campaign created, targeted, and sent entirely from the site, including to a hand-picked list. If one part is refused by your MailerLite plan, I will tell you before building further.
2. Campaign storage and history.
3. Audience picker with live counts, built on the existing subscriber overview.
4. Composer with preview, in the site's Noir/Gold email style, plus test send.
5. Send with a confirmation step and duplicate protection.
6. Reply page and campaign label in the inbox.
7. Tests for the audience rules and a full check with a test campaign sent only to you.

## Technical details

- New admin route `admin.campaigns.tsx` beside `admin.inbox.tsx`, linked from the admin navigation.
- New tables `email_campaigns` (subject, body, audience definition, status, MailerLite campaign id, counts, sent_at) and `email_campaign_recipients` (campaign, email, per-recipient reply token). Admin-only RLS through the existing role check; no public access.
- Server functions, each admin-checked on the server: resolve audience, save draft, send test, send, list history.
- Audience resolution reuses `buildSubscriberOverview` (accounts + leads + tier), then keeps only addresses that are active in MailerLite. Pure function with unit tests: tier selection, individual selection, exclusion of unsubscribed/bounced/no-consent, de-duplication by normalized email.
- Sending: create a MailerLite group for the campaign, additively assign the resolved recipients (same additive assign already used in `mailerlite-sync.server.ts`, so existing groups and automations are untouched), create the campaign with site-rendered HTML, schedule for immediate delivery. Status moves draft → sending → sent with a checked write so a double click or retry cannot send twice.
- Reply link: `/contact/c/$token` (un-nested, like `contact_.r.$token.tsx`). The token maps to recipient + campaign; submitting creates a `contact_messages` thread with a nullable `campaign_id`, then follows the existing inbox flow. Same validation and rate limits as the contact form.
- No change to Lovable Emails templates, pricing, Stripe, or existing MailerLite automations.

## Optional ideas

- Schedule a campaign for a later date.
- Open and click numbers pulled from MailerLite into the history.
- Saved audiences (for example "Free members who downloaded the Launch Vault").
