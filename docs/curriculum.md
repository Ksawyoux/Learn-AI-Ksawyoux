# Curriculum — Paths 0 to 3

30 lessons across four paths, each carrying a working Claude implementation and a working
Codex implementation.

A learner who finishes Path 2 can install and configure a terminal agent, write project
instructions that actually hold, keep useful state across sessions, package repeated work
as a skill, and run all of it without handing the agent more access than the job needs.

Every lesson declares its prerequisites, the capability it unlocks, and the artifact the
reader keeps. The prerequisite graph is validated at build time, so this document and the
shipped content cannot drift apart.

---

## Path 0 — Orientation

**Level 0. Roughly 110 minutes.** Get a terminal agent running and make it do one real
thing in a real project. Nothing here is theory.

| # | `lesson_id` | Title | Min | Asset | Unlocks |
|---|---|---|---|---|---|
| 1 | `why-terminal-agents` | Why a Terminal Agent, Not a Chat Box | 15 | framework | `chooses-agent-surface` |
| 2 | `install-your-agent` | Install Your Agent | 20 | checklist | `runs-terminal-agent` |
| 3 | `first-instruction-file` | Your First Instruction File | 25 | template | `authors-instruction-file` |
| 4 | `slash-commands` | Slash Commands | 25 | checklist | `controls-session-state` |
| 5 | `your-first-real-task` | Your First Real Task | 25 | rubric | `ships-agent-change` |

Chain: 1 → 2 → 3 → 4 → 5.

Lesson 1 is the first of the four comparison lessons `project.md` requires. It exists to
stop the most common misconception before it forms: that a terminal agent is a chat box
with a worse interface.

---

## Path 1 — AI User

**Level 1. Roughly 185 minutes.** Understand what the model actually is, then drive it
deliberately instead of hopefully.

| # | `lesson_id` | Title | Min | Asset | Unlocks |
|---|---|---|---|---|---|
| 6 | `how-models-work` | What the Model Actually Does | 20 | framework | `predicts-model-behavior` |
| 7 | `the-context-window` | The Context Window | 25 | diagram | `manages-context-budget` |
| 8 | `prompting-vs-context-engineering` | Prompting vs. Context Engineering | 20 | framework | `distinguishes-prompt-from-context` |
| 9 | `anatomy-of-a-request` | Anatomy of a Request That Works | 25 | template | `structures-agent-request` |
| 10 | `verifying-output` | Verifying What You Get Back | 25 | checklist | `verifies-model-output` |
| 11 | `reading-the-diff` | Reading the Diff Before You Accept It | 20 | checklist | `reviews-agent-diff` |
| 12 | `when-the-model-is-wrong` | When the Model Is Wrong | 20 | framework | `recovers-from-bad-output` |
| 13 | `research-and-verify` | A Research-and-Verify Workflow | 30 | template | `runs-verified-research` |

Chain: 5 → 6 → 7 → 8 → 9 → 10 → 11 → 12 → 13.

Lesson 8 is a required comparison lesson. Lesson 13 is the path's proof of capability: it
composes everything in Path 1 into one workflow the reader runs on their own material.

---

## Path 2 — AI Operator

**Level 2. Roughly 330 minutes.** Configure a workspace an agent can work inside safely
and repeatedly.

| # | `lesson_id` | Title | Min | Asset | Unlocks |
|---|---|---|---|---|---|
| 14 | `instructions-that-hold` | Instructions That Hold | 30 | template | `writes-durable-instructions` |
| 15 | `instruction-file-vs-memory` | Instruction File vs. Memory | 20 | framework | `separates-rules-from-facts` |
| 16 | `project-memory` | Project Memory | 25 | config | `persists-project-facts` |
| 17 | `skill-vs-prompt` | Skill vs. Prompt | 20 | framework | `identifies-skill-candidates` |
| 18 | `writing-your-first-skill` | Writing Your First Skill | 30 | skill | `authors-skill` |
| 19 | `skills-that-compose` | Skills That Compose | 25 | skill | `composes-skills` |
| 20 | `read-write-and-approval` | Read, Write, and Approval | 25 | config | `scopes-agent-permissions` |
| 21 | `sandboxing-your-agent` | Sandboxing Your Agent | 30 | config | `isolates-agent-workspace` |
| 22 | `secrets-and-your-agent` | Secrets and Your Agent | 25 | checklist | `keeps-secrets-out-of-context` |
| 23 | `tool-allowlists` | Tool Allowlists | 25 | config | `restricts-tool-access` |
| 24 | `session-hygiene` | Session Hygiene | 20 | framework | `manages-session-lifecycle` |
| 25 | `debugging-your-agent` | Debugging Your Agent | 30 | rubric | `diagnoses-agent-failure` |
| 26 | `your-agent-workspace` | Your Agent Workspace | 35 | config | `configures-agent-workspace` |

Chain: 13 → 14 → 15 → 16 → 17 → 18 → 19 → 20 → 21 → 22 → 23 → 24 → 25 → 26.

Lessons 15 and 17 are the remaining required comparison lessons. Lesson 26 is the Level 2
terminal deliverable: the reader ends holding a complete, working workspace
configuration rather than notes about one.

---

## Path 3 — Agentic System Design

**Level 3. 525 minutes.** Compose the patterns into systems: chain, route,
parallelise, critique, ground, constrain, and measure the work an agent does on your behalf.

| # | `lesson_id` | Title | Min | Asset | Unlocks |
|---|---|---|---|---|---|
| 27 | `chaining-steps` | Chaining Steps | 45 | template | `decomposes-task-into-chain` |
| 28 | `routing-work` | Routing Work | 45 | framework | `routes-work-to-handler` |
| 29 | `running-in-parallel` | Running in Parallel | 45 | architecture | `parallelizes-independent-work` |
| 30 | `reflection-loops` | Reflection Loops | 45 | template | `runs-critique-loop` |
| 31 | `tool-use-and-mcp` | Tool Use and MCP | 40 | config | `connects-agent-to-tools` |
| 32 | `planning-before-execution` | Planning Before Execution | 35 | template | `plans-before-executing` |
| 33 | `approval-gates` | Approval Gates | 35 | config | `places-approval-gates` |
| 34 | `multi-agent-topologies` | Multi-Agent Topologies | 40 | architecture | `designs-agent-topology` |
| 35 | `memory-architecture` | Memory Architecture | 45 | architecture | `designs-agent-memory` |
| 36 | `knowledge-retrieval` | Knowledge Retrieval | 55 | architecture | `builds-retrieval-pipeline` |
| 37 | `guardrails-and-threat-model` | Guardrails and the Threat Model | 45 | threat-model | `writes-agent-threat-model` |
| 38 | `evaluating-agentic-systems` | Evaluating Agentic Systems | 50 | eval-harness | `builds-eval-harness` |

Chain: 26 → 27 → 28 → 29 → 30 → 31 → 32 → 33 → 34 → 35 → 36 → 37 → 38.

All twelve are written. The path is sourced from Antonio Gulli's *Agentic Design Patterns*
(chapters 1–8, 10, 13, 14, 18, 19); the terminal-agent implementations, the security
treatment, the computed labs, and the reusable assets are this platform's own.

Each lesson carries a diagram from `content/assets/diagrams/`, validated at build time: a
reference to a diagram that does not exist fails the build, and so does a diagram no lesson
references. Lessons with real arithmetic behind them also carry one or two computed labs from
`components/labs/`, which recompute in the browser from the same pure functions the unit tests
exercise. A lab per lesson is not the rule — a lab appears where there is an algorithm worth
poking, and the lessons carried by a config or a table skip it.

---

## Why the chain is linear

The prerequisite graph is a straight line rather than a branching tree. That is deliberate
at this scale: a branching graph is only useful when a reader can meaningfully skip a
branch, and across 38 lessons in a single skill progression there is no branch worth
skipping. Prerequisites remain advisory — nothing is locked, and every lesson stays
reachable — so a reader who already knows Path 1 can jump straight into Path 2 without the
platform arguing about it.

Branching becomes worth the complexity beyond Path 3, where workflow building and pattern
application genuinely diverge.

## Asset distribution

Across 38 lessons: 8 frameworks (decision aids), 7 templates, 7 config files, 5 checklists,
4 architectures, 2 skills, 2 rubrics, 1 diagram, 1 threat model, 1 eval harness. Paths 0 to 2
are weighted toward config and template because they are about standing something up. Path 3
is where the architecture, threat-model, and eval-harness assets appear, because designing and
measuring a system is what Level 3 is for.

## Security coverage

Every lesson carries a security note, per `project.md`. The concentration in Path 2 is
intentional and matches the threat model: lessons 20 through 23 are where the reader first
gives an agent real access, so that is where permission scoping, isolation, secret
handling, and tool restriction are taught rather than mentioned.
