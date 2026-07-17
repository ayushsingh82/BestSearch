# Pending — Captured Ideas Awaiting Scoping

> Ideas dropped by the user, not yet fully specified or built. Each entry is
> my best-effort interpretation — confirm before implementing. Move an item
> into `planning.md` proper (with a Phase + status) once it's scoped.

---

## 1. Automated post-payment email

**Idea (as understood)**: When a user pays for the service (Stripe checkout succeeds), automatically send them an email related to their SEO / AI-search visibility — likely a welcome/onboarding email that kicks off value immediately (e.g. "here's your first visibility snapshot") rather than making them wait for the weekly digest.

**What exists today**: `app/api/digest/route.ts` sends a weekly rank-change digest via Resend, but only when triggered by an external cron (Vercel Cron / GitHub Actions) — nothing fires automatically off a payment event.

**Open questions**:
- Trigger point: on `checkout.session.completed` in `app/api/stripe/webhook/route.ts`, or after their first scan post-payment?
- Content: welcome + instructions, or an actual scan/visibility snapshot for a domain they specify at checkout?
- Same Resend setup as the digest, or a separate transactional template?

---

## 2. Pay-per-use pricing

**Idea (as understood)**: Add a pay-per-scan option alongside the existing flat-rate Starter/Pro subscriptions — charge per use instead of (or in addition to) monthly.

**What exists today**: `lib/quota.ts` + `lib/stripe.ts` handle a 3-scans-free tier and flat Starter/Pro subscriptions only. No metered/usage-based billing.

**Open questions**:
- Stripe metered billing (usage records against a subscription) vs. simple pay-as-you-go credits?
- Price per scan?
- Does this replace or sit alongside Starter/Pro? (Relates to the existing open question in `planning.md`: "Per-business vs per-keyword pricing?")
- This is also explicitly on the roadmap already at `planning.md` Phase 7 ("Developer tier pricing — charge per scan via API") — worth deciding if this is the same initiative or a separate consumer-facing pay-per-use tier.

---

## 3. Domain/contact search — "list of people by domain"

**Idea (as understood, lowest confidence)**: A searchable database/list of people tied to different domains — contact/decision-maker data per domain. Possible interpretations:
- (a) A prospecting tool for **our own sales** — find contacts at brands who'd want BestSearch (similar to how LinkDR finds outreach targets, but for us selling GEO analytics).
- (b) A **customer-facing feature** — given the citation "gap domains" we already surface (`lib/citationAggregator.ts` — sites that cite competitors but not you), let users find a contact at that domain to pitch for a mention/backlink. This would be a genuinely differentiated feature vs. Peec AI and Novelty SEO, who both surface citation sources but not a path to actually reaching them.
- (c) Something else entirely (recruiting? investor list? this reading is speculative).

**Needs clarification before scoping further** — which of (a)/(b)/(c), and if (b): would need a people/contact-enrichment data source (e.g. Hunter.io, Clearbit, Apollo-style API) we don't currently have wired up.

---

## Next step

Confirm scope on all three with the user, especially #3, before writing any implementation code.
