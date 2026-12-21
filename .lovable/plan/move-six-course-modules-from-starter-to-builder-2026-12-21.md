# Move six course modules from Starter to Builder

## Result

- **Starter:** Modules 1–5 only — 30 lessons covering AI Money Foundations, ChatGPT, Claude, Perplexity, and Prompt Engineering.
- **Builder:** Everything in Starter plus Modules 6–12 — 77 lessons total. This adds the six requested modules plus the existing AI Agents & Skills module.
- **Accelerator:** Unchanged at all 15 modules and 89 lessons.
- Preserve module order, lesson content, preview lessons, member progress, accounts, prices, billing intervals, and admin/legacy Pro access.

## Access changes

1. Change `required_tier` from `starter` to `builder` for exactly these existing module rows:
   - Digital Products with AI (`digital-products`)
   - Sales Funnels & Copywriting (`funnels-copy`)
   - Building Web Apps with Lovable (`lovable-apps`)
   - Automations with n8n (`n8n-automations`)
   - Launching & Selling (`launching`)
   - Scaling AI Income Systems (`scaling`)
2. Confirm exactly six rows change and that Modules 1–5 remain Starter, Module 12 remains Builder, and Modules 13–15 remain Accelerator.
3. Update the shared course totals to Starter **5 modules / 30 lessons**, Builder **12 modules / 77 lessons**, and Accelerator **15 modules / 89 lessons**. Update the access tests to match.

## Website and member-facing copy

1. Update the pricing cards and comparison table:
   - Starter describes Modules 1–5 and 30 lessons, ending at Prompt Engineering rather than launch and scale.
   - Builder explicitly lists the six newly included modules and AI Agents & Skills, in addition to its existing tools, Lab, guides, community, and templates.
   - Add a comparison row for Modules 6–11 that is available to Builder and Accelerator but not Starter.
2. Update the FAQ tier answer and the Ask the Lab plan explanation so they no longer imply every paid tier includes the full course.
3. Update checkout summaries and the contact-reply email preview so Starter and Builder descriptions reflect the new access.
4. Leave accurate Builder references to 12 modules and 77 lessons intact, while adding the moved modules where the copy is meant to explain what Builder adds.

## Public catalogs, artwork, and payment listings

1. Update `public/llms.txt` and the Pinterest product catalog with Starter Modules 1–5 / 30 lessons and Builder Modules 1–12 / 77 lessons.
2. Replace the currently referenced Starter Pinterest artwork (`pin-starter-v3.jpg`) so it advertises Modules 1–5 and 30 lessons, with a five-module course mockup rather than eleven. Keep its existing URL. The current Builder artwork already has the correct total and does not need replacement.
3. Align existing Stripe product descriptions and marketing-feature lists in both sandbox and live for Starter and Builder monthly, annual, and legacy products. Also correct the legacy All-Access Monthly description because that plan maps to Starter-level course access.
4. Change descriptive payment fields only: no new products, price changes, lookup-key changes, subscription-interval changes, or tax-setting changes.

## Verification

1. Run the access unit tests and confirm the new totals.
2. Query the live course data to verify the six required tiers and per-tier module/lesson totals; confirm no lessons or progress records were removed.
3. In the running app, verify:
   - Starter can open Modules 1–5 but sees Modules 6–12 as Builder-locked, including direct lesson links.
   - Builder can open Modules 1–12 but not Accelerator-only modules.
   - Accelerator and admin access remain intact.
   - Public curriculum labels, pricing, FAQ, checkout, and plan summaries show the new inclusions.
4. Inspect the replacement Starter artwork and re-read both live and sandbox payment descriptions.
5. Search for stale Starter claims such as “Modules 1–11,” “69 lessons,” or “Builder adds Module 12,” then resolve any remaining tier-specific occurrences. Confirm the final build has no errors.

## Technical details

- No schema or access-policy migration is needed. Existing lesson access already follows the parent module’s `required_tier`; update the six existing rows with a checked data update.
- Keep the existing tier hierarchy and `hasCourseAccess` logic. Only its displayed totals and tests need adjustment.
- Primary code surfaces: `src/lib/course-access.ts`, `src/lib/__tests__/access.test.ts`, `src/routes/pricing.tsx`, `src/routes/faq.tsx`, `src/lib/ask-the-lab-data.ts`, `src/routes/_authenticated/checkout.tsx`, `src/lib/email-templates/contact-reply.tsx`, `src/routes/api/public/pinterest/catalog[.]tsv.ts`, and `public/llms.txt`.
