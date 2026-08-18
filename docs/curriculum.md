# Curriculum — Paths 0 to 2

The launch curriculum: 25 lessons across three paths, each carrying a working Claude
implementation and a working Codex implementation.

A learner who finishes Path 2 can install and configure a terminal agent, write project
instructions that actually hold, keep useful state across sessions, package repeated work
as a skill, and run all of it without handing the agent more access than the job needs.

Every lesson declares its prerequisites, the capability it unlocks, and the artifact the
reader keeps. The prerequisite graph is validated at build time, so this document and the
shipped content cannot drift apart.

---

## Path 0 — Orientation

**Level 0. Roughly 85 minutes.** Get a terminal agent running and make it do one real
thing in a real project. Nothing here is theory.

| # | `lesson_id` | Title | Min | Asset | Unlocks |
|---|---|---|---|---|---|
| 1 | `why-terminal-agents` | Why a Terminal Agent, Not a Chat Box | 15 | framework | `chooses-agent-surface` |
| 2 | `install-your-agent` | Install Your Agent | 20 | checklist | `runs-terminal-agent` |
| 3 | `first-instruction-file` | Your First Instruction File | 25 | template | `authors-instruction-file` |
| 4 | `your-first-real-task` | Your First Real Task | 25 | rubric | `ships-agent-change` |

Chain: 1 → 2 → 3 → 4.

Lesson 1 is the first of the four comparison lessons `project.md` requires. It exists to
stop the most common misconception before it forms: that a terminal agent is a chat box
with a worse interface.

---

## Path 1 — AI User

**Level 1. Roughly 185 minutes.** Understand what the model actually is, then drive it
deliberately instead of hopefully.

| # | `lesson_id` | Title | Min | Asset | Unlocks |
|---|---|---|---|---|---|
| 5 | `how-models-work` | What the Model Actually Does | 20 | framework | `predicts-model-behavior` |
| 6 | `the-context-window` | The Context Window | 25 | diagram | `manages-context-budget` |
| 7 | `prompting-vs-context-engineering` | Prompting vs. Context Engineering | 20 | framework | `distinguishes-prompt-from-context` |
| 8 | `anatomy-of-a-request` | Anatomy of a Request That Works | 25 | template | `structures-agent-request` |
| 9 | `verifying-output` | Verifying What You Get Back | 25 | checklist | `verifies-model-output` |
| 10 | `reading-the-diff` | Reading the Diff Before You Accept It | 20 | checklist | `reviews-agent-diff` |
| 11 | `when-the-model-is-wrong` | When the Model Is Wrong | 20 | framework | `recovers-from-bad-output` |
| 12 | `research-and-verify` | A Research-and-Verify Workflow | 30 | template | `runs-verified-research` |

Chain: 4 → 5 → 6 → 7 → 8 → 9 → 10 → 11 → 12.

Lesson 7 is a required comparison lesson. Lesson 12 is the path's proof of capability: it
composes everything in Path 1 into one workflow the reader runs on their own material.

---

## Path 2 — AI Operator

**Level 2. Roughly 330 minutes.** Configure a workspace an agent can work inside safely
and repeatedly.

| # | `lesson_id` | Title | Min | Asset | Unlocks |
|---|---|---|---|---|---|
| 13 | `instructions-that-hold` | Instructions That Hold | 30 | template | `writes-durable-instructions` |
| 14 | `instruction-file-vs-memory` | Instruction File vs. Memory | 20 | framework | `separates-rules-from-facts` |
| 15 | `project-memory` | Project Memory | 25 | config | `persists-project-facts` |
| 16 | `skill-vs-prompt` | Skill vs. Prompt | 20 | framework | `identifies-skill-candidates` |
| 17 | `writing-your-first-skill` | Writing Your First Skill | 30 | skill | `authors-skill` |
| 18 | `skills-that-compose` | Skills That Compose | 25 | skill | `composes-skills` |
| 19 | `read-write-and-approval` | Read, Write, and Approval | 25 | config | `scopes-agent-permissions` |
| 20 | `sandboxing-your-agent` | Sandboxing Your Agent | 30 | config | `isolates-agent-workspace` |
| 21 | `secrets-and-your-agent` | Secrets and Your Agent | 25 | checklist | `keeps-secrets-out-of-context` |
| 22 | `tool-allowlists` | Tool Allowlists | 25 | config | `restricts-tool-access` |
| 23 | `session-hygiene` | Session Hygiene | 20 | framework | `manages-session-lifecycle` |
| 24 | `debugging-your-agent` | Debugging Your Agent | 30 | rubric | `diagnoses-agent-failure` |
| 25 | `your-agent-workspace` | Your Agent Workspace | 35 | config | `configures-agent-workspace` |

Chain: 12 → 13 → 14 → 15 → 16 → 17 → 18 → 19 → 20 → 21 → 22 → 23 → 24 → 25.

Lessons 14 and 16 are the remaining required comparison lessons. Lesson 25 is the launch
curriculum's terminal deliverable: the reader ends holding a complete, working workspace
configuration rather than notes about one.

---

## Why the chain is linear

The prerequisite graph is a straight line rather than a branching tree. That is deliberate
at this scale: a branching graph is only useful when a reader can meaningfully skip a
branch, and across 25 lessons in a single skill progression there is no branch worth
skipping. Prerequisites remain advisory — nothing is locked, and every lesson stays
reachable — so a reader who already knows Path 1 can jump straight into Path 2 without the
platform arguing about it.

Branching becomes worth the complexity at Path 3, where workflow building and pattern
application genuinely diverge.

## Asset distribution

Across 25 lessons: 6 config files, 5 frameworks (decision aids), 4 checklists, 4 templates,
3 skills, 2 rubrics, 1 diagram. Weighted toward config and template because Paths 0 to 2
are about standing something up, not about evaluating it — rubric-heavy content belongs to
Level 4.

## Security coverage

Every lesson carries a security note, per `project.md`. The concentration in Path 2 is
intentional and matches the threat model: lessons 19 through 22 are where the reader first
gives an agent real access, so that is where permission scoping, isolation, secret
handling, and tool restriction are taught rather than mentioned.
