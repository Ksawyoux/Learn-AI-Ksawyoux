# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Developers and technical operators who already use AI assistants and want to build
systems with them rather than converse with them. Basic programming competency is
assumed and not taught.

They arrive already able to prompt a model and get useful output. What they cannot yet
do is make that capability durable — turn a correction into a rule, a workflow into a
system, an agent into something they would trust unattended.

The primary reader is solo or effectively solo: no team to learn from, no internal
platform group, no one to review their agent configuration.

## Product Purpose

Move a learner from operating AI through a chat box to designing, securing, and
evaluating agentic systems they build themselves.

Success is measured by what the learner can build, not by lessons completed. The
stated bar: they can install and configure a terminal agent, write project
instructions that hold, build a multi-step workflow, implement human approval gates,
evaluate the result, and identify the security risks in what they made.

## Positioning

Three commitments a neighboring product could not truthfully copy without doing the
same work:

**Genuine tool neutrality.** Every lesson and every pattern carries a working Claude
implementation and a working Codex implementation. Not a concept with vendor
footnotes — two real, tested tracks. Competing material picks one tool.

**Structural enforcement.** The lesson and pattern contracts are executable schemas,
not editorial guidelines. A lesson missing its Codex track, its security
consideration, or its takeaway artifact fails the build and cannot ship. The platform
teaching agentic system design is itself gated by one.

**Security as a default, not an advanced module.** Every lesson states what could go
wrong with the capability it teaches, including when the honest answer is "this is
read-only and safe."

Every lesson ends by handing the learner a reusable artifact — a template, config
file, checklist, or rubric. They leave with a toolkit, not notes.

## Operating Context

The learner reads with their own project open and a terminal running beside the
browser. They are building along, not reading ahead — the platform's own promise that
every lesson produces something reusable only pays off if they act while reading.

**The primary reading width is a half-screen browser window, roughly 700–900px.** Full
width is the secondary case, not the design target. A layout that only works at 1440px
breaks precisely when the learner is doing the thing the platform exists to teach.

Content is authored as MDX in the repository and versioned in git. There is no CMS and
no web editor; authoring is a developer workflow.

## Capabilities and Constraints

- Two content surfaces at launch: a four-region curriculum adventure map with an
  equivalent linear list view, and a non-linear pattern reference library.
- Launch scope is Paths 0–3 (orientation, AI User, AI Operator, Agentic System Design):
  38 lessons shipped and 12 patterns planned, each in both platform tracks. Path 3 is
  complete at twelve lessons.
- No user accounts. Progress is stored in the browser under `learn-ai:progress:v2`
  (older `v1` data is migrated on read); platform selection under `learn-ai:platform:v1`;
  the learner's robot companion under `learn-ai:robot:v1`. Chat is held only in the open tab.
- The robot earns a new form and three parts when every lesson in a path is marked explored;
  it never gates content. Its "abilities" describe what the learner has studied, not what the
  robot can do. Practice and demonstration evidence remain unavailable until exercises and
  assessments exist.
- The robot sits at the bottom of the page and explains selected course text in simple terms.
  Its latest reply appears in a speech bubble; learners can ask follow-up questions there.
  The selected text and questions are sent to Google Gemini through a server endpoint; the
  site does not store chat or expose the API key. The companion cannot run tasks or read a
  learner's files.
- Statically generated. Next.js 15 App Router, React 19, Tailwind v4, TypeScript
  strict. A Cloudflare Worker handles markdown negotiation and MCP; hosting-specific
  server endpoints handle pet chat.
- Prerequisites are advisory. Nothing is locked; all content stays reachable.
- Accessibility target: **WCAG 2.2 AA.** Binding on contrast, visible focus, full
  keyboard operation, and respecting reduced-motion preferences.
- Deliberately out of scope for now: diagnostic assessment, builder tools, capstone
  workspace, community features, Path 4, real code execution, and user accounts.
- Terminology: *lesson*, *pattern*, *path*, *level*, *track*, *reusable asset*. A
  "track" is one platform's implementation of a lesson; a "path" is a sequence of
  lessons at one level.

## Brand Commitments

**Name: Ksawyoux.** The platform is published under the author's own name — a named
individual's teaching platform, where personal authority is the asset. The wordmark's
visual treatment is a design decision, not a product fact, and is not fixed here.

Voice, as established in the shipped content: direct and practical, second person,
unhedged. "You will build," not "one might consider building." Complexity and
limitations are acknowledged plainly rather than smoothed over. No tutorial-speak, no
enthusiasm padding.

## Evidence on Hand

None. There are no learners, testimonials, customers, case studies, benchmarks, or
usage figures, and none may be implied or invented in any surface. The product has not
launched.

## Open Decisions

- Who authors the launch content. Unresolved. Launch scope has since widened rather than
  narrowed: Path 3 is under way, four lessons of twelve.
- Whether the pattern library ships at launch. `content/patterns/` is still empty, so
  every lesson currently declares `related_patterns: []`. Unresolved.
- Domain and any wordmark lockup. Unresolved.
