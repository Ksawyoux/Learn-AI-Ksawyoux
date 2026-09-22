# Weekly quests: design and implementation proposal

## Confirmed direction and status

Idea **6 of 7** in the desktop web gamification initiative. The product owner selected **both personalized suggestions and learner choice**: recommend relevant quests, then let learners select their own weekly goals.

This PR contains a design and build proposal, not application code. Its branch starts directly from `main`, contains only this document, and can be reviewed and merged independently. Related planning PRs are [adventure map #17](https://github.com/Ksawyoux/Learn-AI-Ksawyoux/pull/17), [interactive challenges #18](https://github.com/Ksawyoux/Learn-AI-Ksawyoux/pull/18), [robot avatar #19](https://github.com/Ksawyoux/Learn-AI-Ksawyoux/pull/19), [chapter missions #20](https://github.com/Ksawyoux/Learn-AI-Ksawyoux/pull/20), and [personal inventory #22](https://github.com/Ksawyoux/Learn-AI-Ksawyoux/pull/22).

Quest counts, time budgets, weekly boundaries, and reward details below are proposed defaults. Personalized recommendations with final learner selection are confirmed.

## Purpose and repository context

Help learners decide what to do next and make a realistic commitment to returning. Weekly quests should balance learning something new, practicing an observed gap, and applying a useful asset. Completing a weekly plan means doing the selected activities, not merely visiting on consecutive days.

Reviewed against `main` at `810e0469ff461eb9982d49f49c4c0a7a5f4fd836`:

- The content registry provides stable lesson IDs, path order, prerequisites, capabilities, asset types, and estimated lesson durations.
- Existing quiz and lab components provide individual interactions, but there is no weekly quest catalog, scheduled service, or persistent learner activity/evidence store in current application code.
- The app uses Next.js static export and browser-side interactions without accounts or a backend service. Suggestions can be computed locally from published metadata, learner preferences, and valid progress records.
- Existing navigation is in `components/layout/SiteNav.tsx` and `SiteHeader.tsx`. The new board should have a direct `/quests` route and a small learning-page entry rather than crowding the primary lesson interface.
- Other gamification PRs specify potential progress and reward sources. They are design proposals, so implementation must detect which source features actually exist.

## Learner flow

1. On the learning page, show a compact **Plan your week** card. Selecting it opens the quest board. Participation is optional and all lessons remain accessible.
2. Ask for a practical time budget, proposed as 30, 60, or 120 minutes, with a custom duration option. Offer focus preferences such as continue learning, practice recent topics, or apply skills. Preferences can be changed later.
3. Recommend up to six eligible activities with a short explanation for each: “Next in your current path,” “Practice a boundary case you missed,” or “Apply the checklist you just collected.” Never imply a diagnosed weakness without recorded evidence.
4. The learner chooses up to three quests for the week, sees the estimated total time, and confirms **Set my weekly plan**. Suggestions are never enrolled automatically. Permit fewer quests and flag an over-budget selection without blocking it.
5. Show selected quests with one clear action each, such as Continue lesson, Try challenge, or Open project brief. Progress updates from the underlying learning activity; no second completion click is needed for automatically evaluated events.
6. When the selected goals are done, acknowledge the actual activities completed and show any reward entitlement. Learners can continue studying without needing another weekly plan.
7. At the next week boundary, show a fresh recommendation board and a concise summary of the previous week. Unfinished goals may be chosen again. Original learning progress and earned items remain intact.

Allow adding or replacing unstarted quests during the week. Removing an in-progress goal drops the weekly commitment, not its lesson/challenge work. Retain completed activities and plan-change history so changing the plan cannot manufacture activity or repeated completion rewards.

## Quest categories and concrete examples

| Category | Example | Eligible when | Completion evidence |
| --- | --- | --- | --- |
| Explore | Explore “The Context Window.” | Published lesson is not yet explored; prerequisites influence recommendation only. | First valid Explore milestone for the target after enrollment. |
| Practice | Repair the missing-invoice behavior in the diff exercise. | The corresponding challenge is implemented and eligible. | A qualifying completed attempt for the current exercise revision; guided status remains visible. |
| Revisit | Try a fresh scenario for a concept you recently practiced. | A distinct available variant exists; recent repeat history permits it. | A new qualifying attempt on the selected variant after enrollment, not the old completion flag. |
| Apply | Use the Behavioral Diff Review Checklist on one real change. | The learner has the relevant collected asset and the authored application brief exists. | Explicit self-report against a short rubric; copying/downloading alone does not qualify. |
| Chapter milestone | Complete the Observatory browser mission. | The mission is implemented, relevant, and fits the selected time budget. | Current-revision browser completion with its guided/independent classification. |

Long project extensions should appear as explicitly scoped, independently useful steps—such as write a verification plan—only when the step has its own authored rubric and estimate. Do not pretend a multi-hour capstone fits a 30-minute week. Completing a quest-sized project step must not mark the full boss mission complete.

Only offer activities with functioning destinations and evaluation rules. If only Explore progress is implemented, the board may recommend only learning quests and honestly describe that availability. A learner who has exhausted eligible content should see a useful empty state or the ordinary curriculum links, not an impossible quest.

## Personalization rules

Use an inspectable deterministic ranking function in the first version; no live model or external profiling is required.

1. Build eligible candidates from published quest templates and available learning modules.
2. Favor resumable selected work and the learner's current path, then explicit goals and the next useful lesson.
3. When challenge evidence exists, use specific unmet criteria to suggest a related practice exercise. A single missed question may justify “Practice this topic,” not a broad proficiency judgment.
4. Include a useful application activity when an appropriate collected asset and authored brief exist.
5. Exclude duplicate targets and incompatible commitments. Do not suggest both a quest and a parent quest that the same completion event would trivially finish.
6. Prefer a mix of formats within the time budget, then break ties in a stable documented order. Consider completed/recent targets to avoid monotonous repeats.

Cold start uses the learner's chosen starting path and available introductory lessons. If they have not chosen a path, recommend Orientation with an easy way to browse another region. Missing evidence means unknown, never failed. Viewing an answer or finishing guided practice remains a legitimate learning signal, with a suitable fresh-variant recommendation only when one exists.

Show **Why this quest?** in plain language. Provide Browse all eligible quests and Change focus actions so the recommendation does not become a gate. Once a plan is selected, new evidence or changed preferences must not silently replace it.

## Week, enrollment, and completion semantics

- Proposed week: Monday 00:00 through the next Monday 00:00, start inclusive and end exclusive, in the learner's selected IANA time zone. Initialize from the browser's reported zone and show it in weekly settings; do not infer location.
- Store the calendar week start, pinned zone, and resolved start/end instants with each plan. Compute week boundaries using calendar/time-zone rules, not a fixed 168-hour offset, so daylight-saving changes are handled.
- Time-zone changes apply to the next plan. Travel or changing a preference must not split the active week or award another weekly completion.
- A quest records its enrollment time and exact target/revision/variant. Existing progress can inform the suggestion, but only qualifying activity after enrollment counts as new weekly work. Continuing a partly completed lesson is valid when its Explore milestone occurs after enrollment.
- One activity record is counted once for a given quest instance. Prevent overlapping active quest definitions from consuming the same event for duplicate rewards.
- Completion is evaluated from event time within the pinned week, not the time the board is opened. Reconcile missed updates when returning, preserving the source event's timestamp and ID.
- A week rolls over on the next visit or interaction when its end has passed. A static site needs no cron job or background scheduler for this behavior. If left open across the boundary, refresh the board on focus/visibility change and relevant actions.
- Save the old plan as completed, partly completed, or no activity. Unfinished work stays in its underlying lesson/challenge. A new weekly instance may reuse that draft, but requires a new qualifying completion event in its own interval.
- Local timestamps are learning aids, not a secure competition clock. Treat invalid or future-dated records conservatively; do not attempt device surveillance or make tamper-proof claims. Keep weekly feedback personal.

When an activity is unavailable because content was withdrawn, explain the change and offer replacement. Retain old results as historical and do not silently replace a target with a different assessment revision halfway through a plan.

## Goals and rewards

- Represent the weekly plan as a checklist of selected outcomes, plus estimated time. Do not show a fake measure of actual minutes studied unless a separate measurement feature exists.
- Completing one quest acknowledges its specific outcome. Completing all goals in the current nonempty plan adds a dated weekly achievement; distinguish “Plan adjusted” when commitments changed.
- Issue at most one weekly-plan reward per plan week, regardless of edits or the order of completion. Completing additional work later can appear in the history without regenerating that reward. An empty plan never qualifies.
- Proposed reward: a small recurring achievement stamp and progress toward an authored, nonexclusive robot cosmetic. Exact cosmetic thresholds and XP amounts remain for the mastery/reward proposal. All reward requirements must be visible before selection.
- A self-reported Apply quest can count toward a personal weekly goal, while its result stays labeled self-reported. Weekly completion is a consistency milestone, not proof of mastery.
- Avoid duplicate payment for the same underlying learning event: if a challenge already earns a reward, the quest acknowledges it rather than generating another identical reward. Any separate weekly bonus has its own stable reward ID and documented rule.
- Missing a week does not remove robot abilities, owned parts, inventory items, or previously earned achievements. No streak-loss penalty or escalating daily obligation is required.
- Notifications are in-app status messages in the first version. Email, push, scheduled reminders, and account-based delivery need separate product decisions and infrastructure.

## Visual design

Use an adventure noticeboard at the learner's current region, with a small robot portrait and friendly, direct copy. The board should look like a set of practical choices, with the learner's plan visible alongside recommendations.

- **Header:** week/date range, zone in settings, time budget, and “Choose your quests” or the active plan's summary.
- **Recommended cards:** title, action type, relevant lesson/region, estimated duration, reason for recommendation, expected output, and completion method. Mark project application as self-reported before enrollment.
- **Plan panel:** selected cards, estimated total, clear remove/replace controls, and one Set plan action. Use labeled controls rather than drag-only organization.
- **Active view:** current target, resume action, criterion progress, and feedback. A small count such as “1 of 3 goals completed” must derive from selected commitments.
- **Week summary:** actual completed goals, remaining goals, edited-plan indication where relevant, and a gentle Choose next week action. No red failure screen for incomplete plans.
- **Layout:** on wide desktop, recommendations beside the plan panel; at 700–900px, a stacked layout with a compact plan summary. No sticky elements may cover lesson or quest content.
- Maintain keyboard access, logical focus after selecting/removing a card, accessible announcements for plan changes, visible focus, both themes, and reduced motion. Colors supplement explicit selected/completed/state labels.

Update `DESIGN.md` with board/card states and reward treatment rather than introducing unexplained styling rules in components.

## Suggested implementation

1. Add typed, validated quest templates in a module such as `lib/quests/catalog.ts`. Include stable ID/revision, target kind, eligibility, time estimate, recommendation reason, completion predicate, and optional reward rule. Validate every referenced published target and supported predicate.
2. Define a normalized evidence adapter for Explore milestones, challenge attempts, mission results, and explicit application confirmations. Canonical learning stores retain the evidence; quests retain references and the selected goal's outcome. Add stable event IDs/timestamps where existing progress contracts lack them.
3. Implement pure recommendation, eligibility, duplicate-target detection, enrollment, week-boundary, completion, and reward functions. Supply clock and time-zone inputs explicitly so tests do not depend on the machine's date.
4. Add validated browser persistence, for example `learn-ai:quests:v1`, for preferences, plan/week IDs, selected quest instances, enrollment times, bounded history, consumed evidence references, and deduplicated reward outcomes.
5. Build a static `app/quests/page.tsx` with client components for recommendations, selection, active plan, and previous-week summaries. Keep registry/filesystem code server-side; send only required public metadata to the browser.
6. Integrate post-enrollment events from implemented learning modules and support reconciliation on load. If a source module is absent, omit its templates rather than offering nonfunctional quests. Lesson-based weekly goals require a functioning canonical Explore store and control.
7. Add learner-confirmed application rubrics when Apply quests are introduced. Download or copy clicks are not sufficient evidence of real-world use.
8. Connect optional robot reward claims through an idempotent entitlement adapter; store earned claims until a robot exists. Add a compact learning-page entry and navigation that remains readable beside a terminal.
9. Update product/design/authoring docs with completion semantics, local persistence, time-zone rules, recommendation limits, and how to author eligible quests.

The proposal has no branch dependency. A complete first implementation can deliver personalized selectable Explore goals with real progress and time-zone handling; practice/application/boss adapters can be enabled as their underlying features ship. Scope the implemented formats explicitly in release notes. Merely displaying suggested cards does not complete the core selection → activity → saved outcome flow.

## Storage and failure behavior

Validate persisted templates, instances, week bounds, evidence references, and reward records. Avoid overwriting saved plans with defaults during hydration. If storage is blocked, allow a session-only plan and explain the limitation.

Merge completion evidence and distinct reward IDs safely across tabs. Detect conflicting plan edits using a plan revision and ask the learner which version to keep instead of silently combining incompatible commitments. Completions arriving while editing a plan must be reconciled before applying the edit. Undoing a progress flag does not erase recorded historical weekly activity, and a later re-completion cannot farm the same weekly reward.

Keep sufficient consumed-event and reward identity records even when trimming display history. Historical references to withdrawn content remain readable using saved title/type summaries. A changed template version must not retroactively change what an old week required. Clearing site data removes this browser's plans and local reward entitlements; no cross-device sync is implied.

## Acceptance criteria

- [ ] Learners receive relevant, explainable suggestions and explicitly choose their own weekly quests; nothing enrolls automatically.
- [ ] Time budget, focus preferences, alternative browsing, and plan edits work without restricting lesson access.
- [ ] Cold-start, missing-evidence, exhausted-content, and absent-feature states produce useful, honest results with no broken targets.
- [ ] Recommended activities fit their stated scope and authored time estimates; overlapping targets cannot generate duplicate progress/rewards from one event.
- [ ] At least the Explore flow works end to end: select goal → complete lesson after enrollment → update plan → reload with completion intact.
- [ ] Supported practice, mission, and application formats preserve guided/independent/self-reported evidence and count only qualifying post-enrollment events.
- [ ] Week rollover uses explicit calendar boundaries and a pinned zone, including DST, travel, delayed visits, and a tab open across the boundary.
- [ ] Editing or emptying a plan cannot fabricate activity or repeat its weekly reward; original learning work survives quest removal and rollover.
- [ ] History reports actual activities and plan changes, while missed weeks do not remove previously earned progress or equipment.
- [ ] Revised/withdrawn content, bad timestamps, corrupt/blocked storage, partial writes, and conflicting tab edits have defined recoveries.
- [ ] The board works at 800px and 1440px with narrow-window fallback, both themes, keyboard operation, clear status text, and reduced motion.
- [ ] Static export remains supported, with no live model, account system, background scheduler, or outbound reminder service required.
- [ ] Documentation and release scope identify implemented activity sources and do not treat planning PRs as deployed dependencies.

## Validation plan

For implementation, test recommendation ordering, explanations, eligibility, duplicate-target rejection, time-budget behavior, and cold-start/exhausted catalogs. Exercise enrollment/event boundaries, delayed reconciliation, hints/self-reports, plan edits, empty plans, reward deduplication, and preservation of historical activity.

Use a controllable clock to test Sunday/Monday boundaries, DST transitions, leap/year boundaries, a changed zone, future timestamps, and an app reopened after several weeks. Test concurrent plan edits and evidence arriving while selection is open.

DOM and browser checks should cover selection → activity → completion → reload → rollover, plus removal/replacement, keyboard controls, two-tab conflicts, both themes, reduced motion, and split-screen widths. Run relevant Vitest suites, content validation, and static production build during implementation. This documentation-only PR requires document and diff checks; no runtime behavior changes.

## Relationship to mastery ranks

Weekly quests organize and acknowledge learning activity. The final mastery-rank proposal should consume the underlying skill evidence with explicit thresholds. It must not infer competence from a weekly achievement, accumulated cosmetics, an asset download, or a self-reported project action alone.
