/**
 * Scripts for the interactive terminal in each lesson's Implementation.
 *
 * They live here rather than as props in the MDX for a mechanical reason:
 * next-mdx-remote/rsc drops non-primitive props on their way to a client
 * component, so `steps={[…]}` arrives undefined while `id="…"` arrives intact.
 * Keeping them in TypeScript is the better trade anyway — the shapes are
 * checked, and every lesson's demo is editable in one place.
 *
 * Key format: `<lesson_id>:<platform>`. A lesson with no entry renders no
 * demo, which is the correct default for one that has nothing to show running.
 */

export type DemoStep = {
  /** What the reader "types". Omit for a step that is pure output. */
  cmd?: string
  /** Lines the tool prints back. */
  out?: string[]
  /** One line of editorial — why this step matters. Set in the reading face. */
  note?: string
  /** Context panel: percentages of the window, summing to <= 100. */
  ctx?: { system?: number; files?: number; talk?: number }
  /** Files panel: the tree as it stands after this step. */
  files?: string[]
  /** Tier panel: what the agent may do after this step. */
  tier?: "read" | "edit" | "run"
}

export type DemoScript = {
  panel?: "context" | "files" | "tier" | "none"
  label: string
  steps: DemoStep[]
}

export const DEMOS: Record<string, DemoScript> = {
  "the-context-window:claude": {
    panel: "context",
    label: "claude — your-project",
    steps: [
      {
        cmd: "claude",
        out: ["Claude Code v2.1.234", "Loaded CLAUDE.md"],
        ctx: { system: 8, files: 4, talk: 0 },
        note: "A fresh session is not empty. Tools and your instruction file are already resident.",
      },
      {
        cmd: "/context",
        out: ["System + tools    8%", "CLAUDE.md         4%", "Conversation      0%", "Free             88%"],
        ctx: { system: 8, files: 4, talk: 0 },
        note: "The command that turns a feeling into a number.",
      },
      {
        cmd: "read src/ and tell me how routing works",
        out: ["Read 34 files", "Routing resolves in src/router/resolve.ts …"],
        ctx: { system: 8, files: 41, talk: 6 },
        note: "Thirty-four files answered one question — and they stay resident for every question after it.",
      },
      {
        cmd: "now refactor the auth guard",
        out: ["Read 11 files", "Proposed a diff across 4 files"],
        ctx: { system: 8, files: 52, talk: 21 },
      },
      {
        cmd: "/context",
        out: ["System + tools    8%", "Files read       52%", "Conversation     21%", "Free             19%"],
        ctx: { system: 8, files: 52, talk: 21 },
        note: "The routing explanation you no longer need is still costing you 41%.",
      },
      {
        cmd: "/compact",
        out: ["Summarised 38 exchanges.", "Context freed: 46%"],
        ctx: { system: 8, files: 14, talk: 12 },
        note: "Compaction keeps the thread and drops the evidence. If the work is already in files, /clear is the better trade.",
      },
    ],
  },

  "the-context-window:codex": {
    panel: "context",
    label: "codex — your-project",
    steps: [
      {
        cmd: "codex --sandbox read-only",
        out: ["codex-cli 0.147.0", "Loaded AGENTS.md"],
        ctx: { system: 9, files: 3, talk: 0 },
        note: "Read-only costs the same context as read-write. The tier limits damage, not size.",
      },
      {
        cmd: "/status",
        out: ["model     gpt-5.6", "sandbox   read-only", "context   12% used"],
        ctx: { system: 9, files: 3, talk: 0 },
      },
      {
        cmd: "explain how routing works",
        out: ["Read 34 files", "Routing resolves in src/router/resolve.ts …"],
        ctx: { system: 9, files: 40, talk: 7 },
        note: "Same cost, different tool. The window is a property of the model, not the harness.",
      },
      {
        cmd: "/mention src/auth/guard.ts",
        out: ["Added src/auth/guard.ts to context"],
        ctx: { system: 9, files: 44, talk: 9 },
        note: "Naming the file you need beats asking it to go and find the file you need.",
      },
      {
        cmd: "/compact",
        out: ["Conversation summarised.", "Context freed: 31%"],
        ctx: { system: 9, files: 16, talk: 8 },
      },
    ],
  },

  "skill-vs-prompt:claude": {
    panel: "files",
    label: "claude — your-project",
    steps: [
      {
        cmd: "claude",
        out: ["Claude Code v2.1.234"],
        files: [],
        note: "First, the prompt way. Watch what it leaves behind.",
      },
      {
        cmd: "review my uncommitted diff for missing error handling",
        out: ["Read 6 files", "Three findings, ranked by severity …"],
        files: [],
        note: "A good answer. Nothing on disk — tomorrow you retype the request and phrase it differently.",
      },
      {
        cmd: "/clear",
        out: ["Conversation cleared."],
        files: [],
        note: "And the procedure is gone with it. That is the whole case against the prompt.",
      },
      {
        cmd: "mkdir -p .claude/skills/diff-review",
        out: [],
        files: [".claude/skills/diff-review/"],
        note: "Now the skill way.",
      },
      {
        cmd: "$EDITOR .claude/skills/diff-review/SKILL.md",
        out: ["Wrote 24 lines: trigger, procedure, verification step"],
        files: [".claude/skills/diff-review/", ".claude/skills/diff-review/SKILL.md"],
        note: "The same procedure, written once, in a file the next session reads for itself.",
      },
      {
        cmd: "/diff-review src/api/handlers.ts",
        out: [
          "Using skill: diff-review",
          "1. Unhandled rejection at handlers.ts:88",
          "2. Error swallowed by bare catch at handlers.ts:140",
          "Verification: npm test -- handlers",
        ],
        files: [".claude/skills/diff-review/", ".claude/skills/diff-review/SKILL.md"],
        note: "Same quality of review, no re-explaining — and it ends with the check you always forget to ask for.",
      },
    ],
  },

  "skill-vs-prompt:codex": {
    panel: "files",
    label: "codex — your-project",
    steps: [
      {
        cmd: "codex --sandbox read-only",
        out: ["codex-cli 0.147.0"],
        files: [],
      },
      {
        cmd: "review my uncommitted diff for missing error handling",
        out: ["Read 6 files", "Three findings, ranked …"],
        files: [],
        note: "Useful once. It exists only in this transcript.",
      },
      {
        cmd: "/new",
        out: ["Started a new conversation."],
        files: [],
        note: "Gone. Any procedure you refined during that review went with it.",
      },
      {
        cmd: "$EDITOR AGENTS.md",
        out: ["Added a Diff review section: trigger, procedure, verification"],
        files: ["AGENTS.md"],
        note: "Codex reads durable rules from AGENTS.md, so the procedure lives there instead of a skill directory.",
      },
      {
        cmd: "codex",
        out: [
          "Loaded AGENTS.md",
          "Diff review procedure available",
        ],
        files: ["AGENTS.md"],
        note: "A new session, and the procedure arrives with it — that is the whole difference.",
      },
    ],
  },

  "read-write-and-approval:claude": {
    panel: "tier",
    label: "claude — your-project",
    steps: [
      {
        cmd: "claude --permission-mode plan",
        out: ["Claude Code v2.1.234", "Permission mode: plan"],
        tier: "read",
        note: "Start narrow. The agent can read everything and change nothing.",
      },
      {
        cmd: "find where the retry budget is configured",
        out: ["Read 12 files", "src/net/retry.ts:14 — MAX_ATTEMPTS = 3"],
        tier: "read",
        note: "Nothing here needed write access. Most investigation does not.",
      },
      {
        cmd: "/permissions",
        out: ["acceptEdits — file writes allowed, commands still prompt"],
        tier: "edit",
        note: "Widen only when the task actually turns into a change.",
      },
      {
        cmd: "raise it to 5 and add a test",
        out: ["Edited src/net/retry.ts", "Created src/net/retry.test.ts"],
        tier: "edit",
      },
      {
        cmd: "npm test -- retry",
        out: ["Allow `npm test -- retry`? (y/N)", "› y", "2 passing"],
        tier: "run",
        note: "The command tier still asks each time. That prompt is the last checkpoint before something runs.",
      },
      {
        cmd: "/permissions",
        out: ["plan — back to read only"],
        tier: "read",
        note: "Narrow again when the task is done. A tier widened for one afternoon is the tier in force next month.",
      },
    ],
  },

  "read-write-and-approval:codex": {
    panel: "tier",
    label: "codex — your-project",
    steps: [
      {
        cmd: "codex --sandbox read-only --ask-for-approval untrusted",
        out: ["codex-cli 0.147.0", "sandbox: read-only"],
        tier: "read",
        note: "Codex names the same decision with two flags: what it may touch, and when it must ask.",
      },
      {
        cmd: "find where the retry budget is configured",
        out: ["Read 12 files", "src/net/retry.ts:14 — MAX_ATTEMPTS = 3"],
        tier: "read",
      },
      {
        cmd: "/approvals",
        out: ["sandbox: workspace-write", "approval: on-request"],
        tier: "edit",
        note: "workspace-write is the working tree and nothing outside it.",
      },
      {
        cmd: "raise it to 5 and add a test",
        out: ["Edited src/net/retry.ts", "Created src/net/retry.test.ts"],
        tier: "edit",
      },
      {
        cmd: "/diff",
        out: ["src/net/retry.ts   +1 −1", "src/net/retry.test.ts  +18"],
        tier: "edit",
        note: "Read the diff before you widen any further. This is the step people skip.",
      },
      {
        cmd: "npm test -- retry",
        out: ["Approve command? (y/N)", "› y", "2 passing"],
        tier: "run",
      },
    ],
  },
}
