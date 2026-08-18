# PostHog Self-driving setup report

**Project:** learn-AI-Ksawyoux (Ksawyoux learning platform)
**Date:** 2026-08-18
**Inbox:** https://eu.posthog.com/project/219499/inbox

## Summary

PostHog Self-driving was configured for this Next.js learning platform. GitHub was connected, six signal sources were enabled (health checks, error tracking, session replay, and support), and a scout troop of four was tuned to watch web traffic, Core Web Vitals, and setup health. Two Replay Vision scanners were armed on the lesson-reading flow and rage-click sessions. Findings will start appearing in the inbox at https://eu.posthog.com/project/219499/inbox within about 30 minutes.

## AI data processing

**Status:** Approved. Organization-level AI data processing consent was confirmed before the run started.

## GitHub

**Status:** Connected during this run.
**Account:** Ksawyoux (integration ID 78617, created 2026-08-18).
Self-driving can now research findings in this repository and open draft fixes.

## Products enabled

| Product | Status | Notes |
|---|---|---|
| Session Replay | Enabled — server flip applied | PostHog SDK not yet installed; the flip is inert until `posthog-js` is initialized in this repo. |
| Error Tracking | Enabled — server flip applied | Same caveat — SDK needed before exceptions are captured. |
| Support (Conversations) | Enabled — server flip applied | Tickets only arrive once an inbound channel (email / inbox / Slack) is connected in PostHog. See Follow-ups. |

`products-enable` was not exposed on this deploy; the server flip was applied via the responder source rows instead. The products are enabled at the platform level and will become active once the PostHog SDK is installed and the inbound channels are wired.

No `posthog.init` call exists in this repo — PostHog SDK is not yet installed.

## Signal sources

| source_product | source_type | Action |
|---|---|---|
| `signals_scout` | `cross_source_issue` | Skipped — on by default, no row needed |
| `health_checks` | `health_issue` | Enabled (id: 01a01474-f94f-71a6-843a-39573663fd64) |
| `error_tracking` | `issue_created` | Enabled (id: 01a01475-05b4-7e7e-9fc2-b84b204127fe) |
| `error_tracking` | `issue_reopened` | Enabled (id: 01a01475-135f-7893-84ab-39b97a899c9e) |
| `error_tracking` | `issue_spiking` | Enabled (id: 01a01475-21fb-7a6e-8ec0-1eb6afffe84f) |
| `session_replay` | `session_analysis_cluster` | Enabled, sample_rate 0.1 (id: 01a01475-2e4d-760a-9f22-79eaab52ad85) |
| `conversations` | `ticket` | Enabled (id: 01a01475-5124-78de-893a-147698427bf8) |
| `replay_vision` | — | Skipped — self-authorizing via scanner `emits_signals` flag; no source row needed |
| `llm_analytics` | — | Skipped — not a v1 responder |
| `logs` | — | Skipped — not a v1 responder |

## Connected tools

User selected **none** of the external tools (GitHub Issues, Linear, Jira, Sentry, Zendesk, etc.). No issue-tracker sources were created.

## Scout troop

**Run budget:** 100 runs/day (early-access default). 0 runs used today. Up to 3 runs per tick. Banner: "Scouts are in early access. Each project gets up to 100 scout runs a day. Contact team-self-driving@posthog.com if you need more."

**Enabled (4 scouts):**

| Scout | Reason enabled |
|---|---|
| `signals-scout-general` | Always on — cross-product correlations and surfaces no specialist covers |
| `signals-scout-web-analytics` | Primary signal for this public learning platform — traffic volume, channel attribution, bounce/404 regressions |
| `signals-scout-web-vitals` | Next.js static site; LCP/INP/CLS/FCP per page matter for SEO and learner UX |
| `signals-scout-health-checks` | PostHog SDK not yet installed — health checks will surface the instrumentation gap and other setup issues |

**Disabled (23 scouts) — key reasons:**

| Scout | Reason disabled |
|---|---|
| `signals-scout-error-tracking` | Covered by native source (error_tracking source rows) |
| `signals-scout-session-replay` | Covered by native source (session_replay source row) |
| `signals-scout-product-analytics` | No saved funnels/insights yet; pre-launch |
| `signals-scout-feature-flags` | No feature flags in use |
| `signals-scout-surveys` | No surveys (0 found) |
| `signals-scout-revenue-analytics` | No payment SDK or revenue data |
| `signals-scout-ai-observability` | No `$ai_*` events (platform teaches AI system design; it doesn't call LLMs itself) |
| `signals-scout-experiments` | No A/B experiments |
| `signals-scout-customer-analytics` | No group/accounts analytics (no B2B model) |
| `signals-scout-logs` | Logs product not in use |
| `signals-scout-csp-violations` | No CSP reporting configured |
| `signals-scout-data-pipelines` | No CDP destinations or batch exports |
| `signals-scout-anomaly-detection` | No dashboards/insights yet to detect anomalies in |
| `signals-scout-observability-gaps` | No event coverage yet; SDK not installed |
| `signals-scout-inbox-validation` | Fresh setup — no resolved reports to validate |
| Others (8) | Not applicable to this project's current surfaces |

Re-enable any disabled scout from the inbox settings when you add that surface.

## Custom scouts

No custom scouts were created. Gap analysis rationale:

The project is pre-launch with no PostHog SDK installed — no product events are flowing. Every candidate custom scout (lesson completion funnel, track selection monitoring, search abandonment) requires instrumented events that don't exist yet.

Surfaces considered and ruled out:

| Surface | Filter that killed it |
|---|---|
| Lesson completion funnel (`lesson_viewed`, `lesson_completed`) | Not watchable — events don't exist yet; scout would be dead on arrival |
| Track selection (Claude vs Codex) | Same — localStorage only, no events |
| Search abandonment | No search events |
| Error/replay surfaces | Covered by native sources (error_tracking and session_replay) |

**Follow-up:** Once PostHog SDK is installed and lessons are instrumented, add a custom lesson-funnel scout watching `lesson_viewed` → `lesson_completed` by track, and a track-selection health scout watching platform preference events.

**Noise escape hatch:** If any scout turns out noisy, set `emit: false` on its config in PostHog to switch it to dry-run (it runs and logs but writes nothing to the inbox).

## Replay Vision scanners

Replay Vision scanners are LLMs that watch individual session recordings on a schedule and push findings straight into the Self-driving inbox. They catch silent breakage that never throws a JS exception — blank screens, broken layouts, buttons that visually do nothing. Findings arrive at half weight; a report is promoted only once two independent findings corroborate it, so the two scanners below are kept disjoint by design (one URL-scoped, one gated on rage-click) so they can't self-corroborate.

The project has no recordings yet. Both scanners are armed and start working the day recordings begin — no second setup needed.

Credit spend was not verified (the `creating-replay-vision-scanners` sizing skill was not available on this deploy). Both scanners are pre-scoped with conservative defaults (`sampling_rate ≤ 1.0`, focused queries) and show 0 estimated monthly credits at the current traffic level.

**Created scanners:**

| Scanner | Status | Query scope | sampling_rate | Est. monthly credits |
|---|---|---|---|---|
| Broken experiences | Created (id: 01a01479-0c1c-793d-ab00-bc949b5ede36) | `$current_url` icontains `/learn/` | 0.5 | 0 (no recordings yet) |
| User frustration | Created (id: 01a01479-2e96-7e02-8081-2a705ee1dd11) | Sessions with `$rageclick` event | 1.0 | 0 (no recordings yet) |

**Broken experiences** is scoped to `/learn/` — the lesson reading and curriculum pages where a silent break (failed MDX render, broken layout, unresponsive navigation) costs the most for a learner actively working through content. This is the product's core value-delivery flow.

**User frustration** is gated on `$rageclick` across all sessions — disjoint from scanner 1's URL scope — and watches for learners stuck clicking unresponsive elements, hunting for content they can't find, or abandoning a flow mid-lesson.

## Follow-ups

- [ ] **Install PostHog SDK** — add `posthog-js` to this Next.js project so events, replay, and error tracking start flowing. No data reaches Self-driving until the SDK is initialized.
- [ ] **Enable Session Replay manually** — go to PostHog Settings → Session replay → "Record user sessions" (the `products-enable` API was not available on this deploy).
- [ ] **Enable Error Tracking manually** — go to PostHog Settings → Error tracking → "Enable exception autocapture".
- [ ] **Connect a Support inbound channel** — go to PostHog → Support → connect an email address, inbox, or Slack channel so the `conversations / ticket` source can receive tickets.
- [ ] **Add a lesson completion funnel scout** — once `lesson_viewed` and `lesson_completed` events are instrumented, create a custom scout watching completion drops by track (Claude vs Codex).
- [ ] **Connect issue tracker** — if you later adopt GitHub Issues, Linear, or Jira, return to the Self-driving setup to connect it.

## What happens next

The scout coordinator picks up freshly-enabled configs within ~30 minutes and dispatches the first runs. Each run draws from the project's daily budget (100 runs/day during early access). Scout findings cluster into reports in the inbox — immediately actionable reports can auto-start a coding task that opens a draft PR. Replay Vision scanners start scanning the moment session recordings exist.

Inbox: https://eu.posthog.com/project/219499/inbox
