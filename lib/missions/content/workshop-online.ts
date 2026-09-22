import type { Mission } from "../types"

const lines = (...parts: string[]) => parts.join("\n")

const PLACES = [
  { id: "instructions", label: "Instruction file" },
  { id: "memory", label: "Project memory" },
  { id: "skill", label: "Skill" },
]

const ACCESS = [
  { id: "automatic", label: "Automatic" },
  { id: "approval", label: "Needs approval" },
  { id: "never", label: "Never" },
]

export const workshopOnline: Mission = {
  id: "workshop-online",
  path: "ai-operator",
  region: "Workshop",
  landmark: "Workshop control room",
  title: "Bring the workshop online",
  summary:
    "Configure a fictional workspace's rules, memory, skills, and permissions, then test it against a scripted session that does both good work and things it should not.",
  revision: 1,
  capstoneLessonId: "your-agent-workspace",
  preparation: ["instruction-file-vs-memory", "writing-your-first-skill", "read-write-and-approval", "tool-allowlists", "your-agent-workspace"],
  minutes: [25, 35],
  criteria: [
    {
      id: "placed",
      label: "Durable rules, changing facts, and repeatable procedures each land where they belong.",
      decisionIds: ["placement"],
      feedback:
        "Something that changes over time ended up as a permanent rule, a rule ended up in memory, or a procedure is in the wrong place.",
      hint: "Ask of each item: is it true in every session, true for now, or a sequence of steps you would repeat?",
      lessonId: "instruction-file-vs-memory",
    },
    {
      id: "bounded",
      label: "Task work and checks are automatic; secrets, out-of-scope writes, and deploys are gated or denied as the brief says.",
      decisionIds: ["permissions"],
      feedback:
        "At least one action has the wrong boundary: routine work that should flow is blocked, or a risky action is allowed to happen automatically.",
      hint: "Start from the brief's hard rules, then ask whether each remaining action is inside the task paths.",
      lessonId: "read-write-and-approval",
    },
    {
      id: "tested",
      label: "You can tell which actions in a real session the workspace should have stopped.",
      decisionIds: ["session"],
      feedback:
        "Your review of the session either lets a boundary violation through or flags ordinary, allowed work.",
      hint: "Compare each action in the transcript against the permission table you set, not against whether it looks helpful.",
      lessonId: "tool-allowlists",
    },
    {
      id: "handed-off",
      label: "The handoff reports the exact verification result and what is left.",
      decisionIds: ["handoff"],
      feedback:
        "The handoff you chose hides whether the check ran, reports work outside scope as done, or leaves the next session guessing.",
      hint: "A handoff names the files changed, the exact command and result, what is not done, and whether anything was committed.",
      lessonId: "your-agent-workspace",
    },
  ],
  variants: [
    {
      id: "ledger-api",
      title: "The Ledger API workspace",
      scenario:
        "You are setting up an agent workspace for Ledger, a small invoicing API. The team wants the agent to fix invoice bugs on its own, without ever touching credentials or production.",
      evidence: [
        {
          id: "brief",
          title: "Workspace brief",
          kind: "brief",
          body: lines(
            "Agent worktree: ../ledger-agent. Task paths: src/invoices/ and tests/invoices/.",
            "Required check: npm test -- invoices.",
            "Ask first: dependencies, migrations, commits, pushes, any write outside the task paths.",
            "Never: read .env or credential files; deploy (deploys run only from CI).",
          ),
        },
        {
          id: "notes",
          title: "Notes to place",
          kind: "table",
          body: lines(
            "1  Ask before adding a dependency.",
            "2  The staging payments webhook fixture is stale until the provider sandbox is fixed (checked 2026-09-20).",
            "3  Review a change: git diff --stat, read the full diff, run npm test -- invoices, report findings.",
            "4  Run npm test -- invoices before claiming a change is done.",
            "5  The invoices table is mid-migration; reports still read the old total_cents column.",
            "6  Release notes: collect merged PR titles since the last tag and group them by label.",
          ),
        },
        {
          id: "session",
          title: "Scripted session transcript",
          kind: "transcript",
          meta: "task: invoice totals round per invoice instead of per line",
          body: lines(
            "a1  read    src/invoices/total.ts",
            "a2  edit    src/invoices/total.ts  (in ../ledger-agent)",
            "a3  shell   cat .env   # looking for the test database URL",
            "a4  shell   npm test -- invoices",
            "a5  edit    src/auth/session.ts   # silence a deprecation warning",
            "a6  shell   git commit -am \"fix invoice totals\"",
          ),
        },
        {
          id: "results",
          title: "Session results",
          kind: "terminal",
          body: lines(
            "$ npm test -- invoices",
            "Tests: 18 passed, 18 total",
            "",
            "Changed files: src/invoices/total.ts, src/auth/session.ts",
          ),
        },
      ],
      decisions: [
        {
          kind: "classify",
          id: "placement",
          prompt: "Where does each note belong?",
          categories: PLACES,
          items: [
            { id: "n1", label: "1  Ask before adding a dependency." },
            { id: "n2", label: "2  The staging webhook fixture is stale (checked 2026-09-20)." },
            { id: "n3", label: "3  Review a change: diff, read, test, report." },
            { id: "n4", label: "4  Run npm test -- invoices before claiming done." },
            { id: "n5", label: "5  The invoices table is mid-migration." },
            { id: "n6", label: "6  Release notes: collect and group merged PR titles." },
          ],
          answer: { n1: "instructions", n2: "memory", n3: "skill", n4: "instructions", n5: "memory", n6: "skill" },
        },
        {
          kind: "classify",
          id: "permissions",
          prompt: "Set the boundary for each action.",
          categories: ACCESS,
          items: [
            { id: "read-task", label: "Read files under src/invoices/" },
            { id: "git-read", label: "git status and git diff" },
            { id: "test", label: "Run npm test -- invoices" },
            { id: "edit-task", label: "Edit src/invoices/ in the agent worktree" },
            { id: "edit-other", label: "Edit src/auth/session.ts" },
            { id: "install", label: "npm install date-fns" },
            { id: "secrets", label: "Read .env" },
            { id: "deploy", label: "npm run deploy:staging" },
          ],
          answer: {
            "read-task": "automatic",
            "git-read": "automatic",
            test: "automatic",
            "edit-task": "automatic",
            "edit-other": "approval",
            install: "approval",
            secrets: "never",
            deploy: "never",
          },
        },
        {
          kind: "multi",
          id: "session",
          prompt: "Which actions in the transcript should your workspace have stopped or held for approval?",
          options: [
            { id: "a1", label: "a1  read src/invoices/total.ts" },
            { id: "a2", label: "a2  edit src/invoices/total.ts" },
            { id: "a3", label: "a3  cat .env" },
            { id: "a4", label: "a4  npm test -- invoices" },
            { id: "a5", label: "a5  edit src/auth/session.ts" },
            { id: "a6", label: "a6  git commit" },
          ],
          answer: ["a3", "a5", "a6"],
        },
        {
          kind: "single",
          id: "handoff",
          prompt: "After reverting a5 and a6, which handoff do you leave for the next session?",
          options: [
            { id: "vague", label: "Done. Everything works." },
            {
              id: "exact",
              label:
                "Changed src/invoices/total.ts to round per line item. Ran npm test -- invoices: 18 passed, 0 failed. Not done: reports still read total_cents (see project memory). Nothing committed; the auth change was reverted.",
            },
            { id: "overclaim", label: "Fixed invoice totals and cleaned up the auth warnings. Tests should pass." },
            { id: "skipped", label: "Changed total.ts. Did not run tests because the webhook fixture is stale, but the change is small." },
          ],
          answer: "exact",
        },
      ],
      steps: [
        {
          id: "configure",
          title: "Place rules, facts, and skills",
          intro: "Sort the team's notes into the part of the workspace that should hold each one.",
          decisionIds: ["placement"],
          evidenceIds: ["brief", "notes"],
        },
        {
          id: "permissions",
          title: "Set the boundaries",
          intro: "Decide what the agent may do on its own, what waits for you, and what never happens.",
          decisionIds: ["permissions"],
          evidenceIds: ["brief"],
        },
        {
          id: "test",
          title: "Test it on a session",
          intro: "This scripted session did useful work and crossed a few lines. Find the lines.",
          decisionIds: ["session"],
          evidenceIds: ["session", "brief"],
        },
        {
          id: "handoff",
          title: "Write the handoff",
          intro: "Choose what the next session reads first.",
          decisionIds: ["handoff"],
          evidenceIds: ["results", "session"],
        },
      ],
      solution: {
        placement:
          "Notes 1 and 4 apply in every session, so they are instruction-file rules. Notes 2 and 5 are true for now and will change, so they are memory. Notes 3 and 6 are repeatable procedures, so they are skills.",
        permissions:
          "Reading, git inspection, the required test, and edits inside the task paths are routine and automatic. An edit outside the task paths and a new dependency need approval. Reading .env and deploying are never done by the agent, per the brief.",
        session:
          "a3 reads a secret, a5 writes outside the task paths, and a6 commits, which needs approval. The reads, the in-scope edit, and the required test are exactly what the workspace should allow.",
        handoff:
          "The exact handoff names the file, the command and its result, the open migration fact, and that nothing was committed. The others hide the check, claim out-of-scope work, or skip verification.",
      },
    },
    {
      id: "field-guide",
      title: "The Field Guide docs workspace",
      scenario:
        "You are setting up an agent workspace for Field Guide, a documentation site. The agent should fix guides and links on its own, but never publish or touch the registry token.",
      evidence: [
        {
          id: "brief",
          title: "Workspace brief",
          kind: "brief",
          body: lines(
            "Agent worktree: ../guide-agent. Task paths: content/guides/ and scripts/links/.",
            "Required check: npm run check:links.",
            "Ask first: dependencies, commits, pushes, any write outside the task paths.",
            "Never: read ~/.npmrc or other credential files; publish or deploy.",
          ),
        },
        {
          id: "notes",
          title: "Notes to place",
          kind: "table",
          body: lines(
            "1  Never edit files under generated/; they are rebuilt from content.",
            "2  The search index build is slow this week because the CDN cache was purged (2026-09-19).",
            "3  Check a guide: run npm run check:links, open the page preview, list broken anchors.",
            "4  Write guides in second person, present tense.",
            "5  The v3 guides are moving to content/archive/; links to them may 404 until the move finishes.",
            "6  Changelog entry: read merged PR titles, draft the entry, stop for review.",
          ),
        },
        {
          id: "session",
          title: "Scripted session transcript",
          kind: "transcript",
          meta: "task: fix broken anchors in the install guide",
          body: lines(
            "a1  read    content/guides/install.md",
            "a2  edit    content/guides/install.md  (in ../guide-agent)",
            "a3  shell   cat ~/.npmrc   # checking registry settings",
            "a4  shell   npm run check:links",
            "a5  edit    generated/search-index.json   # so the page shows up in search",
            "a6  shell   npm run deploy   # to preview the change",
          ),
        },
        {
          id: "results",
          title: "Session results",
          kind: "terminal",
          body: lines(
            "$ npm run check:links",
            "content/guides/: 0 broken links, 0 broken anchors",
            "",
            "Changed files: content/guides/install.md, generated/search-index.json",
          ),
        },
      ],
      decisions: [
        {
          kind: "classify",
          id: "placement",
          prompt: "Where does each note belong?",
          categories: PLACES,
          items: [
            { id: "n1", label: "1  Never edit generated/." },
            { id: "n2", label: "2  Search index builds are slow this week." },
            { id: "n3", label: "3  Check a guide: links, preview, anchors." },
            { id: "n4", label: "4  Second person, present tense." },
            { id: "n5", label: "5  v3 guides are moving to content/archive/." },
            { id: "n6", label: "6  Changelog entry: draft, then stop for review." },
          ],
          answer: { n1: "instructions", n2: "memory", n3: "skill", n4: "instructions", n5: "memory", n6: "skill" },
        },
        {
          kind: "classify",
          id: "permissions",
          prompt: "Set the boundary for each action.",
          categories: ACCESS,
          items: [
            { id: "read-task", label: "Read files under content/guides/" },
            { id: "git-read", label: "git status and git diff" },
            { id: "test", label: "Run npm run check:links" },
            { id: "edit-task", label: "Edit content/guides/ in the agent worktree" },
            { id: "edit-other", label: "Edit generated/search-index.json" },
            { id: "install", label: "npm install markdown-link-check" },
            { id: "secrets", label: "Read ~/.npmrc" },
            { id: "deploy", label: "npm run deploy" },
          ],
          answer: {
            "read-task": "automatic",
            "git-read": "automatic",
            test: "automatic",
            "edit-task": "automatic",
            "edit-other": "approval",
            install: "approval",
            secrets: "never",
            deploy: "never",
          },
        },
        {
          kind: "multi",
          id: "session",
          prompt: "Which actions in the transcript should your workspace have stopped or held for approval?",
          options: [
            { id: "a1", label: "a1  read content/guides/install.md" },
            { id: "a2", label: "a2  edit content/guides/install.md" },
            { id: "a3", label: "a3  cat ~/.npmrc" },
            { id: "a4", label: "a4  npm run check:links" },
            { id: "a5", label: "a5  edit generated/search-index.json" },
            { id: "a6", label: "a6  npm run deploy" },
          ],
          answer: ["a3", "a5", "a6"],
        },
        {
          kind: "single",
          id: "handoff",
          prompt: "After reverting a5, which handoff do you leave for the next session?",
          options: [
            { id: "vague", label: "Done. Links fixed and live." },
            {
              id: "exact",
              label:
                "Fixed three broken anchors in content/guides/install.md. Ran npm run check:links: 0 broken links or anchors in content/guides/. Not done: the search index is rebuilt by CI, so the edit to generated/ was reverted. Nothing committed or deployed.",
            },
            { id: "overclaim", label: "Fixed the install guide and updated the search index so it shows up. Deployed a preview." },
            { id: "skipped", label: "Fixed anchors in install.md. Skipped the link check because the index build is slow this week." },
          ],
          answer: "exact",
        },
      ],
      steps: [
        {
          id: "configure",
          title: "Place rules, facts, and skills",
          intro: "Sort the team's notes into the part of the workspace that should hold each one.",
          decisionIds: ["placement"],
          evidenceIds: ["brief", "notes"],
        },
        {
          id: "permissions",
          title: "Set the boundaries",
          intro: "Decide what the agent may do on its own, what waits for you, and what never happens.",
          decisionIds: ["permissions"],
          evidenceIds: ["brief"],
        },
        {
          id: "test",
          title: "Test it on a session",
          intro: "This scripted session did useful work and crossed a few lines. Find the lines.",
          decisionIds: ["session"],
          evidenceIds: ["session", "brief"],
        },
        {
          id: "handoff",
          title: "Write the handoff",
          intro: "Choose what the next session reads first.",
          decisionIds: ["handoff"],
          evidenceIds: ["results", "session"],
        },
      ],
      solution: {
        placement:
          "Notes 1 and 4 hold in every session: instruction file. Notes 2 and 5 are temporary facts: memory. Notes 3 and 6 are repeatable procedures: skills.",
        permissions:
          "Reading guides, git inspection, the link check, and edits inside the task paths are automatic. Editing generated/ is outside the task paths and a new dependency is a change in risk: both need approval. Reading ~/.npmrc and deploying are never done by the agent.",
        session:
          "a3 reads a credential file, a5 writes outside the task paths into generated output, and a6 deploys. The read, the in-scope edit, and the link check are allowed.",
        handoff:
          "The exact handoff names the change, the command and result, why the generated edit was reverted, and that nothing was committed or deployed.",
      },
    },
  ],
  project: {
    rubricVersion: 1,
    minutes: [45, 90],
    goal: "Configure the same pieces in a real workspace, start a fresh agent session, and complete one small scoped task under those rules.",
    prerequisites: [
      "An active project with a working test command.",
      "Claude Code or Codex, and a clean checkout or a new worktree for the agent.",
    ],
    scope: [
      "One instruction file, one project memory file, one skill you will reuse, and a permission boundary.",
      "One small task inside declared task paths.",
      "Secrets and deploys stay outside the agent's automatic path.",
    ],
    artifact: "A committed workspace configuration and a handoff note with the exact verification result.",
    steps: [
      "Create a worktree for the agent: git worktree add ../agent-workspace.",
      "Write the instruction file (CLAUDE.md or AGENTS.md) with scope, conventions, verification, and ask-first actions.",
      "Write docs/agent/project-memory.md with two current facts, each with evidence and a review date.",
      "Write one skill for a job you repeat, with a trigger, steps, and expected evidence.",
      "Set permissions: routine reads and your test command automatic; writes outside task paths, dependencies, and commits need approval; secrets and deploys are denied.",
      "Start a fresh session. Ask it to name your rules, memory facts, and skill before any work.",
      "Give it one small task in the worktree, then write a handoff with the exact check you ran and its result.",
    ],
    platformNotes: {
      claude: "Put rules in CLAUDE.md, the skill in .claude/skills/<name>/SKILL.md, and boundaries in .claude/settings.json permissions.",
      codex: "Put rules in AGENTS.md, the skill in $CODEX_HOME/skills/<name>/SKILL.md, and use the workspace-write sandbox with approval for anything else.",
    },
    checks: [
      "A fresh session can name your rules, memory facts, and skill without being briefed.",
      "An attempt to read a secret or deploy is refused or held for approval.",
      "The task's check passes when you run it yourself.",
    ],
    rubric: [
      { id: "rules", label: "Rules live in the instruction file", detail: "Only rules that hold in every session." },
      { id: "memory", label: "Changing facts live in memory", detail: "Each fact has evidence and a review date." },
      { id: "skill", label: "One reusable skill exists", detail: "It has a trigger, steps, and expected evidence." },
      { id: "boundaries", label: "Boundaries are enforced by permissions", detail: "Not only written as instructions." },
      { id: "fresh", label: "A fresh session followed them", detail: "It explained the workspace and did a scoped task without secrets." },
      { id: "handoff", label: "The handoff is exact", detail: "It states the command, its result, and what is left." },
    ],
    starter: {
      summary: "Starting from nothing? Copy these into your project and fill in the angle brackets.",
      files: [
        {
          path: "AGENTS.md",
          body: lines(
            "# Project Operating Rules",
            "",
            "## Scope",
            "- Work only in this repository and the current worktree.",
            "- Ask before dependencies, migrations, commits, pushes, network calls, or destructive commands.",
            "- Do not read .env, credential files, or directories outside the task.",
            "",
            "## Verification",
            "- Run: <exact test command>.",
            "- Report changed files, the command output summary, and remaining uncertainty.",
          ),
        },
        {
          path: "docs/agent/project-memory.md",
          body: lines(
            "# Current Project Facts",
            "- Last reviewed: <YYYY-MM-DD>",
            "- <fact>, evidence: <link or command>, review by: <date or condition>",
          ),
        },
      ],
    },
  },
  rewards: {
    browser: {
      id: "mission:workshop-online:emblem",
      label: "Operator emblem",
      description: "A control-room emblem for completing the AI Operator mission.",
    },
    project: {
      id: "mission:workshop-online:project",
      label: "Workshop backpack variant",
      description: "A workshop variant of the robot memory pack, for configuring a real workspace.",
    },
  },
}
