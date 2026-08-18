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
  "why-terminal-agents:claude": {
    panel: "files",
    label: "claude — your-project",
    steps: [
      { cmd: "claude", out: ["Claude Code v2.1.234", "cwd: ~/your-project"], files: [], note: "The agent starts inside the repository. That is the whole difference from a chat box." },
      { cmd: "which files handle rate limiting?", out: ["Read 9 files", "src/net/limiter.ts and src/api/middleware.ts"], files: [], note: "No pasting. It opened the files itself." },
      { cmd: "add a jitter option to the limiter, with a test", out: ["Edited src/net/limiter.ts", "Created src/net/limiter.test.ts"], files: ["src/net/limiter.ts", "src/net/limiter.test.ts"], note: "In a chat window this is where you start copying code back by hand." },
      { cmd: "npm test -- limiter", out: ["3 passing"], files: ["src/net/limiter.ts", "src/net/limiter.test.ts"], note: "And it can check its own work, which a chat box cannot do at all." },
    ],
  },
  "why-terminal-agents:codex": {
    panel: "files",
    label: "codex — your-project",
    steps: [
      { cmd: "codex", out: ["codex-cli 0.147.0", "cwd: ~/your-project"], files: [] },
      { cmd: "which files handle rate limiting?", out: ["Read 9 files", "src/net/limiter.ts, src/api/middleware.ts"], files: [], note: "Same move: it reads the repository rather than asking you to describe it." },
      { cmd: "add a jitter option, with a test", out: ["Edited src/net/limiter.ts", "Created src/net/limiter.test.ts"], files: ["src/net/limiter.ts", "src/net/limiter.test.ts"] },
      { cmd: "/diff", out: ["src/net/limiter.ts       +12 −2", "src/net/limiter.test.ts  +24"], files: ["src/net/limiter.ts", "src/net/limiter.test.ts"], note: "The work is on disk and reviewable — not in a transcript you have to transcribe." },
    ],
  },

  "install-your-agent:claude": {
    label: "your machine",
    steps: [
      { cmd: "npm install -g @anthropic-ai/claude-code", out: ["added 1 package"] },
      { cmd: "claude --version", out: ["2.1.234"], note: "Version first. Half of all setup problems are an old binary." },
      { cmd: "cd your-project && claude", out: ["Welcome to Claude Code", "cwd: ~/your-project"] },
      { cmd: "list the top-level files and tell me what this project is", out: ["Read package.json, README.md", "A Next.js 15 app with a content pipeline under lib/content."], note: "This is the only install check that matters: can it see your actual project?" },
    ],
  },
  "install-your-agent:codex": {
    label: "your machine",
    steps: [
      { cmd: "npm install -g @openai/codex", out: ["added 1 package"] },
      { cmd: "codex --version", out: ["codex-cli 0.147.0"] },
      { cmd: "codex login", out: ["Opened browser for sign-in", "Signed in."], note: "Codex authenticates separately from install. Do it before the first real task, not during one." },
      { cmd: "cd your-project && codex --sandbox read-only", out: ["sandbox: read-only", "cwd: ~/your-project"], note: "Start read-only. You are testing that it can see the project, not letting it change one." },
      { cmd: "what is this project?", out: ["Read package.json, README.md", "A Next.js 15 app with a content pipeline."] },
    ],
  },

  "slash-commands:claude": {
    panel: "context",
    label: "claude — your-project",
    steps: [
      { cmd: "claude", out: ["Claude Code v2.1.234"], ctx: { system: 9, files: 3, talk: 0 } },
      { cmd: "/help", out: ["/clear  /compact  /context  /model", "/permissions  /memory  /status  /cost", "/goal  /loop  /plugin  /mcp  /agents"], ctx: { system: 9, files: 3, talk: 0 }, note: "Authoritative for your version. Any written list — including this lesson's — ages." },
      { cmd: "…forty minutes of work…", out: ["12 files read, 30 exchanges"], ctx: { system: 9, files: 44, talk: 27 }, note: "Now the session has a shape you can act on." },
      { cmd: "/status", out: ["model        claude-opus-5", "permissions  acceptEdits", "context      80% used"], ctx: { system: 9, files: 44, talk: 27 }, note: "Three facts you were guessing at a moment ago." },
      { cmd: "/clear", out: ["Conversation cleared."], ctx: { system: 9, files: 3, talk: 0 }, note: "The reversed decision you kept re-explaining is gone. No paragraph of prompt does this." },
    ],
  },
  "slash-commands:codex": {
    panel: "context",
    label: "codex — your-project",
    steps: [
      { cmd: "codex", out: ["codex-cli 0.147.0"], ctx: { system: 10, files: 3, talk: 0 } },
      { cmd: "/status", out: ["model     gpt-5.6", "sandbox   workspace-write", "context   13% used"], ctx: { system: 10, files: 3, talk: 0 } },
      { cmd: "…a long refactor…", out: ["18 files read"], ctx: { system: 10, files: 46, talk: 24 } },
      { cmd: "/diff", out: ["4 files changed, +86 −31"], ctx: { system: 10, files: 46, talk: 26 }, note: "Codex gives you the diff as a command. Read it before you accept anything." },
      { cmd: "/new", out: ["Started a new conversation."], ctx: { system: 10, files: 3, talk: 0 }, note: "The harness equivalent of /clear. The work stays on disk; the noise does not." },
    ],
  },

  "first-instruction-file:claude": {
    panel: "files",
    label: "claude — your-project",
    steps: [
      { cmd: "claude", out: ["No CLAUDE.md found"], files: [], note: "Without one, every session starts from zero conventions." },
      { cmd: "add validation to the signup handler", out: ["Added zod as a dependency", "Edited src/api/signup.ts"], files: ["src/api/signup.ts"], note: "A library you did not want, because nothing told it you already had a helper." },
      { cmd: "/init", out: ["Read 40 files", "Wrote CLAUDE.md"], files: ["CLAUDE.md", "src/api/signup.ts"] },
      { cmd: "$EDITOR CLAUDE.md", out: ["Added: Validation lives in src/http/validation.ts.", "Added: Do not add dependencies without asking."], files: ["CLAUDE.md", "src/api/signup.ts"], note: "Generated files are a starting point. The rules that hold are the ones you write." },
      { cmd: "claude", out: ["Loaded CLAUDE.md"], files: ["CLAUDE.md", "src/api/signup.ts"] },
      { cmd: "add validation to the login handler", out: ["Used validateBody from src/http/validation.ts", "Edited src/api/login.ts"], files: ["CLAUDE.md", "src/api/signup.ts", "src/api/login.ts"], note: "Same request, different outcome. The correction became a rule instead of a repeat." },
    ],
  },
  "first-instruction-file:codex": {
    panel: "files",
    label: "codex — your-project",
    steps: [
      { cmd: "codex", out: ["No AGENTS.md found"], files: [], note: "Codex reads AGENTS.md, not CLAUDE.md. Same job, different filename." },
      { cmd: "add validation to the signup handler", out: ["Added a new dependency", "Edited src/api/signup.ts"], files: ["src/api/signup.ts"] },
      { cmd: "/init", out: ["Wrote AGENTS.md"], files: ["AGENTS.md", "src/api/signup.ts"] },
      { cmd: "$EDITOR AGENTS.md", out: ["Added: Validation lives in src/http/validation.ts."], files: ["AGENTS.md", "src/api/signup.ts"] },
      { cmd: "codex", out: ["Loaded AGENTS.md"], files: ["AGENTS.md", "src/api/signup.ts"], note: "If you use both tools, keep both files — and keep them saying the same thing." },
    ],
  },

  "your-first-real-task:claude": {
    panel: "files",
    label: "claude — your-project",
    steps: [
      { cmd: "git checkout -b agent/empty-state", out: ["Switched to a new branch"], files: [], note: "A branch first. Review is easier when the work is isolated." },
      { cmd: "claude --permission-mode plan", out: ["Permission mode: plan"], files: [] },
      { cmd: "the results list shows nothing when a filter matches zero rows. Fix it.", out: ["Read 7 files", "Plan: add an empty state to ResultsList, with a clear-filters action"], files: [], note: "Plan mode makes it say what it intends before it does anything." },
      { cmd: "/permissions", out: ["acceptEdits"], files: [] },
      { cmd: "go ahead", out: ["Edited src/components/ResultsList.tsx", "Created src/components/EmptyState.tsx"], files: ["src/components/ResultsList.tsx", "src/components/EmptyState.tsx"] },
      { cmd: "git diff --stat", out: ["2 files changed, +48 −3"], files: ["src/components/ResultsList.tsx", "src/components/EmptyState.tsx"], note: "Read it before you accept it. Forty-eight lines is small enough that there is no excuse not to." },
    ],
  },
  "your-first-real-task:codex": {
    panel: "files",
    label: "codex — your-project",
    steps: [
      { cmd: "git checkout -b agent/empty-state", out: ["Switched to a new branch"], files: [] },
      { cmd: "codex --sandbox read-only --ask-for-approval untrusted", out: ["sandbox: read-only"], files: [] },
      { cmd: "the results list shows nothing when a filter matches zero rows. What would you change?", out: ["Read 7 files", "Would add an empty state to ResultsList with a clear-filters action"], files: [], note: "Read-only first is the Codex equivalent of planning before acting." },
      { cmd: "/approvals", out: ["sandbox: workspace-write"], files: [] },
      { cmd: "do it", out: ["Edited src/components/ResultsList.tsx", "Created src/components/EmptyState.tsx"], files: ["src/components/ResultsList.tsx", "src/components/EmptyState.tsx"] },
      { cmd: "/diff", out: ["2 files changed, +48 −3"], files: ["src/components/ResultsList.tsx", "src/components/EmptyState.tsx"], note: "Accepting without reading this is how an agent workflow quietly becomes a liability." },
    ],
  },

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

  "how-models-work:claude": {
    label: "claude — your-project",
    steps: [
      { cmd: "what does our BillingCycle enum contain?", out: ["BillingCycle likely contains MONTHLY, QUARTERLY, ANNUAL."], note: "Fluent, plausible, and produced without opening a single file. Note the word likely." },
      { cmd: "read src/billing/types.ts and answer again", out: ["Read src/billing/types.ts", "MONTHLY, ANNUAL, TRIAL_14. There is no QUARTERLY."], note: "Same model, same question. The difference is evidence, not intelligence." },
      { cmd: "why were you wrong the first time?", out: ["The first answer came from patterns in similar codebases, not from your repository."], note: "That is the failure mode in one line: a model predicts, and prediction without evidence is a guess in a confident voice." },
    ],
  },
  "how-models-work:codex": {
    label: "codex — your-project",
    steps: [
      { cmd: "codex --sandbox read-only", out: ["sandbox: read-only"] },
      { cmd: "what does our BillingCycle enum contain?", out: ["Probably MONTHLY, QUARTERLY, ANNUAL."] },
      { cmd: "/mention src/billing/types.ts", out: ["Added src/billing/types.ts to context"], note: "Naming the file is faster than arguing with the guess." },
      { cmd: "answer again", out: ["MONTHLY, ANNUAL, TRIAL_14."], note: "The fix for a confident wrong answer is almost never a better prompt. It is evidence." },
    ],
  },

  "prompting-vs-context-engineering:claude": {
    label: "claude — your-project",
    steps: [
      { cmd: "make the checkout flow faster", out: ["Suggested memoising components and lazy-loading the summary panel."], note: "Generic advice, because the request carried no evidence about your actual bottleneck." },
      { cmd: "rewrite it more carefully, be specific and think step by step", out: ["Suggested memoising components, lazy-loading, and debouncing input."], note: "A better-worded prompt bought nothing. This is the moment people keep re-prompting." },
      { cmd: "read perf/checkout-trace.json and name the top three costs", out: ["Read perf/checkout-trace.json", "1. 1.9s in POST /api/tax — blocking render", "2. 240ms re-render on every keystroke", "3. 180ms of unused polyfills"], note: "Same model, same task. One file changed the answer from advice into a diagnosis." },
      { cmd: "fix the blocking tax call", out: ["Edited src/checkout/Summary.tsx — tax now resolves after paint"], note: "Prompting phrases the question. Context engineering supplies what the question needs." },
    ],
  },
  "prompting-vs-context-engineering:codex": {
    label: "codex — your-project",
    steps: [
      { cmd: "make the checkout flow faster", out: ["Suggested memoisation and code-splitting."], note: "No evidence in, no diagnosis out." },
      { cmd: "/mention perf/checkout-trace.json", out: ["Added perf/checkout-trace.json to context"] },
      { cmd: "name the top three costs", out: ["1. 1.9s blocking POST /api/tax", "2. 240ms keystroke re-render", "3. 180ms unused polyfills"], note: "The trace was always on disk. The model just had no way to know it mattered." },
    ],
  },

  "anatomy-of-a-request:claude": {
    label: "claude — your-project",
    steps: [
      { cmd: "clean up the auth code", out: ["Renamed 14 symbols, split 3 files, changed the session shape"], note: "You got a large diff you now have to review line by line, because you never said what done looked like." },
      { cmd: "git reset --hard", out: ["HEAD is now at 4a91c2f"], note: "The cost of a vague request is measured in reverted work." },
      { cmd: "In src/auth/session.ts, replace the manual cookie parsing with the existing parseCookies helper from src/http/cookies.ts. Do not change the session shape or any public signature. Verify with: npm test -- session", out: ["Read 4 files", "Edited src/auth/session.ts (−31 +6)", "npm test -- session: 8 passing"], note: "Outcome, constraints, evidence, verification. Four parts, one small reviewable diff." },
    ],
  },
  "anatomy-of-a-request:codex": {
    label: "codex — your-project",
    steps: [
      { cmd: "clean up the auth code", out: ["Proposed a 12-file refactor"] },
      { cmd: "/undo", out: ["Reverted the last change."], note: "Codex gives you an undo. Use it early rather than reviewing a diff you never wanted." },
      { cmd: "In src/auth/session.ts, use parseCookies from src/http/cookies.ts instead of manual parsing. Keep the session shape and signatures. Verify: npm test -- session", out: ["Edited src/auth/session.ts (−31 +6)", "8 passing"], note: "The same four parts. The tool changed; the anatomy of a good request did not." },
    ],
  },

  "verifying-output:claude": {
    label: "claude — your-project",
    steps: [
      { cmd: "fix the date parsing bug and confirm it works", out: ["Edited src/util/date.ts", "This should now handle the timezone case correctly."], note: "Should. That is a claim, and a claim is not a check." },
      { cmd: "npm test -- date", out: ["1 failing", "expected 2026-03-01, received 2026-02-28"], note: "Thirty seconds of running the suite beat any amount of reading the diff." },
      { cmd: "the test fails at the month boundary. Fix it and run the suite yourself.", out: ["Edited src/util/date.ts", "npm test -- date: 6 passing"], note: "Ask for the check as part of the task, not as a follow-up you might forget." },
      { cmd: "git diff --stat", out: ["1 file changed, +4 −2"], note: "Passing tests plus a diff you have actually read. Either alone is not verification." },
    ],
  },
  "verifying-output:codex": {
    label: "codex — your-project",
    steps: [
      { cmd: "fix the date parsing bug", out: ["Edited src/util/date.ts", "This should resolve it."] },
      { cmd: "/diff", out: ["src/util/date.ts  +4 −2"], note: "Read the change before you trust the summary of the change." },
      { cmd: "npm test -- date", out: ["Approve command? (y/N)", "› y", "1 failing"], note: "The summary was confident and wrong. The suite was neither." },
      { cmd: "fix the month boundary and re-run the suite", out: ["Edited src/util/date.ts", "6 passing"] },
    ],
  },

  "reading-the-diff:claude": {
    panel: "files",
    label: "claude — your-project",
    steps: [
      { cmd: "add retry to the upload client", out: ["Edited src/upload/client.ts", "Edited src/config/defaults.ts", "Edited package.json"], files: ["src/upload/client.ts", "src/config/defaults.ts", "package.json"], note: "You asked about one file. Three changed. That gap is the whole lesson." },
      { cmd: "git diff package.json", out: ["+  p-retry: ^6.2.0"], files: ["src/upload/client.ts", "src/config/defaults.ts", "package.json"], note: "A dependency you did not agree to, in a file you were not thinking about." },
      { cmd: "git diff src/config/defaults.ts", out: ["-  timeout: 5000", "+  timeout: 30000"], files: ["src/upload/client.ts", "src/config/defaults.ts", "package.json"], note: "And a global timeout raised sixfold — which fixes the retry test and changes every other request in the app." },
      { cmd: "git checkout -- package.json src/config/defaults.ts", out: ["Restored 2 files"], files: ["src/upload/client.ts"], note: "Review is per file, not per summary. The summary said retry; the diff said three things." },
    ],
  },
  "reading-the-diff:codex": {
    panel: "files",
    label: "codex — your-project",
    steps: [
      { cmd: "add retry to the upload client", out: ["Edited 3 files"], files: ["src/upload/client.ts", "src/config/defaults.ts", "package.json"] },
      { cmd: "/diff", out: ["src/upload/client.ts     +22 −4", "src/config/defaults.ts   +1 −1", "package.json             +1"], files: ["src/upload/client.ts", "src/config/defaults.ts", "package.json"], note: "Scan the file list before the hunks. An unexpected filename is the cheapest signal you get." },
      { cmd: "/undo", out: ["Reverted the last change."], files: [], note: "Cheaper than unpicking a global timeout change three weeks from now." },
    ],
  },

  "when-the-model-is-wrong:claude": {
    panel: "context",
    label: "claude — your-project",
    steps: [
      { cmd: "the parser should accept trailing commas", out: ["Edited src/parse/lexer.ts"], ctx: { system: 8, files: 22, talk: 14 }, note: "Wrong file. The grammar is not in the lexer." },
      { cmd: "no, that is wrong, try again", out: ["Edited src/parse/lexer.ts differently"], ctx: { system: 8, files: 24, talk: 22 }, note: "Correcting without new information gets you a second guess from the same evidence." },
      { cmd: "no, still wrong, think harder", out: ["Edited src/parse/lexer.ts a third way"], ctx: { system: 8, files: 26, talk: 33 }, note: "Three failed attempts are now in context, teaching it that lexer.ts is the place to look." },
      { cmd: "/clear", out: ["Conversation cleared."], ctx: { system: 8, files: 4, talk: 0 }, note: "Restart beats repair once the wrong path is the dominant evidence." },
      { cmd: "trailing commas are rejected in src/parse/grammar.ts. Allow them in object and array literals only.", out: ["Read src/parse/grammar.ts", "Edited src/parse/grammar.ts (+7 −2)", "npm test -- parse: 41 passing"], ctx: { system: 8, files: 12, talk: 6 }, note: "Correct once with better evidence. Restate if that fails. Restart before you correct a fourth time." },
    ],
  },
  "when-the-model-is-wrong:codex": {
    panel: "context",
    label: "codex — your-project",
    steps: [
      { cmd: "the parser should accept trailing commas", out: ["Edited src/parse/lexer.ts"], ctx: { system: 9, files: 20, talk: 12 } },
      { cmd: "that is wrong", out: ["Edited src/parse/lexer.ts differently"], ctx: { system: 9, files: 22, talk: 21 }, note: "Same loop, different tool." },
      { cmd: "/new", out: ["Started a new conversation."], ctx: { system: 9, files: 4, talk: 0 } },
      { cmd: "/mention src/parse/grammar.ts", out: ["Added src/parse/grammar.ts to context"], ctx: { system: 9, files: 10, talk: 0 }, note: "Start the retry from the right evidence rather than hoping it finds it." },
      { cmd: "allow trailing commas in object and array literals", out: ["Edited src/parse/grammar.ts (+7 −2)", "41 passing"], ctx: { system: 9, files: 12, talk: 5 } },
    ],
  },

  "research-and-verify:claude": {
    label: "claude — your-project",
    steps: [
      { cmd: "should we move from bcrypt to argon2?", out: ["Argon2 is generally recommended as more resistant to GPU attacks."], note: "True in the abstract, and useless as a decision — no sources, no constraints, nothing about your system." },
      { cmd: "answer again with sources, and read src/auth/hash.ts and package.json first", out: ["Read src/auth/hash.ts, package.json", "You are on bcrypt@5 with cost 12.", "OWASP Password Storage Cheat Sheet: argon2id preferred, bcrypt cost 10+ acceptable.", "RFC 9106 defines the argon2id parameters."], note: "Now every claim has an address you can check." },
      { cmd: "which of those sources actually says bcrypt at cost 12 is inadequate?", out: ["None of them. OWASP lists bcrypt cost 10+ as acceptable."], note: "The question that turns research into a decision: make it name the source that supports the change." },
      { cmd: "write the recommendation with the tradeoff", out: ["Wrote docs/adr/006-password-hashing.md", "Recommendation: stay on bcrypt cost 12; revisit if offline-attack risk changes."], note: "A defensible answer can be no. Research that only ever agrees with the premise is not research." },
    ],
  },
  "research-and-verify:codex": {
    label: "codex — your-project",
    steps: [
      { cmd: "codex --sandbox read-only", out: ["sandbox: read-only"], note: "Research is a read-only job. Do not grant write access to answer a question." },
      { cmd: "should we move from bcrypt to argon2?", out: ["Argon2 is generally preferred."] },
      { cmd: "/mention src/auth/hash.ts", out: ["Added src/auth/hash.ts to context"] },
      { cmd: "answer with sources, and say which one supports changing", out: ["bcrypt@5, cost 12.", "OWASP lists bcrypt cost 10+ as acceptable — no source here requires the change."], note: "Ask which source supports the action, not whether the action sounds sensible." },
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

  "instructions-that-hold:claude": {
    panel: "files",
    label: "claude — your-project",
    steps: [
      { cmd: "wc -l CLAUDE.md", out: ["412 CLAUDE.md"], files: ["CLAUDE.md"], note: "Four hundred lines of rules, appended one incident at a time." },
      { cmd: "grep -n 'be careful' CLAUDE.md", out: ["88:  Be careful with database code.", "213: Be careful when touching auth.", "377: Please be careful about performance."], files: ["CLAUDE.md"], note: "Three rules that name no observable condition. The agent cannot check any of them." },
      { cmd: "which rules in CLAUDE.md did you apply on the last change, and which could you not check?", out: ["Applied: use validateBody; no new dependencies.", "Could not check: be careful with database code — no condition given."], files: ["CLAUDE.md"], note: "Ask the agent which rules are actionable. It will tell you which ones are decoration." },
      { cmd: "$EDITOR CLAUDE.md", out: ["Replaced 3 vague rules with: All database access goes through src/db/client.ts. No raw SQL in route handlers.", "Now 240 lines."], files: ["CLAUDE.md"], note: "Shorter and stronger. A rule you can verify beats three you cannot." },
    ],
  },
  "instructions-that-hold:codex": {
    panel: "files",
    label: "codex — your-project",
    steps: [
      { cmd: "wc -l AGENTS.md", out: ["380 AGENTS.md"], files: ["AGENTS.md"] },
      { cmd: "which rules here could you not verify against the code?", out: ["Read AGENTS.md", "4 rules state intent without a checkable condition."], files: ["AGENTS.md"], note: "A read-only session is the right place to audit your own instruction file." },
      { cmd: "$EDITOR AGENTS.md", out: ["Rewrote 4 rules as conditions. Now 260 lines."], files: ["AGENTS.md"], note: "Instruction files decay by accretion. Editing one down is maintenance, not tidying." },
    ],
  },

  "instruction-file-vs-memory:claude": {
    panel: "files",
    label: "claude — your-project",
    steps: [
      { cmd: "cat CLAUDE.md", out: ["Do not add dependencies without asking.", "The staging database was migrated on 12 March.", "Validation lives in src/http/validation.ts.", "Ask Priya about the billing rewrite."], files: ["CLAUDE.md"], note: "Two standing rules and two facts that expire. They are in the same file, so they age together." },
      { cmd: "$EDITOR CLAUDE.md", out: ["Kept the two rules. Removed the two facts."], files: ["CLAUDE.md"], note: "A rule is true until you change your mind. A fact is true until Tuesday." },
      { cmd: "$EDITOR docs/project-notes.md", out: ["Moved the migration date and the billing-rewrite owner here, with dates."], files: ["CLAUDE.md", "docs/project-notes.md"], note: "Facts get a file the agent reads on request, not one it loads into every session." },
      { cmd: "claude", out: ["Loaded CLAUDE.md (2 rules)"], files: ["CLAUDE.md", "docs/project-notes.md"], note: "Every session now carries only what should govern every session." },
    ],
  },
  "instruction-file-vs-memory:codex": {
    panel: "files",
    label: "codex — your-project",
    steps: [
      { cmd: "cat AGENTS.md", out: ["No raw SQL in handlers.", "Staging migrated 12 March.", "Ask Priya about billing."], files: ["AGENTS.md"] },
      { cmd: "$EDITOR AGENTS.md", out: ["Rules only. 1 rule kept."], files: ["AGENTS.md"] },
      { cmd: "$EDITOR docs/project-notes.md", out: ["Dated facts moved here."], files: ["AGENTS.md", "docs/project-notes.md"], note: "Same split, same reason: a standing rule and a perishable fact should not share a lifetime." },
    ],
  },

  "project-memory:claude": {
    panel: "files",
    label: "claude — your-project",
    steps: [
      { cmd: "cat docs/project-notes.md", out: ["The queue is Redis-backed.", "We are moving to SQS."], files: ["docs/project-notes.md"], note: "Undated. Which of these is true today?" },
      { cmd: "grep -rn 'sqs\|redis' src/queue/", out: ["src/queue/client.ts:8  import { SQSClient }"], files: ["docs/project-notes.md"], note: "The move already happened. The note is now actively wrong." },
      { cmd: "$EDITOR docs/project-notes.md", out: ["2026-06-02 — Queue moved from Redis to SQS. See src/queue/client.ts."], files: ["docs/project-notes.md"], note: "A date and a pointer. The date lets you distrust it later; the pointer lets you check it now." },
      { cmd: "read docs/project-notes.md, then tell me anything it claims that the code contradicts", out: ["Read docs/project-notes.md and src/", "No contradictions found."], files: ["docs/project-notes.md"], note: "Run this occasionally. Memory that is never audited becomes documentation that lies." },
    ],
  },
  "project-memory:codex": {
    panel: "files",
    label: "codex — your-project",
    steps: [
      { cmd: "codex --sandbox read-only", out: ["sandbox: read-only"], files: ["docs/project-notes.md"] },
      { cmd: "compare docs/project-notes.md against src/ and list stale claims", out: ["Read 22 files", "Stale: the queue is Redis-backed — src/queue/client.ts uses SQS."], files: ["docs/project-notes.md"], note: "An audit is a read-only task. It needs no write access at all." },
      { cmd: "$EDITOR docs/project-notes.md", out: ["2026-06-02 — Queue moved to SQS."], files: ["docs/project-notes.md"] },
    ],
  },

  "session-hygiene:claude": {
    panel: "context",
    label: "claude — your-project",
    steps: [
      { cmd: "claude", out: ["Loaded CLAUDE.md"], ctx: { system: 8, files: 4, talk: 0 }, note: "One session, one task. That is the whole discipline." },
      { cmd: "…finish the retry work…", out: ["3 files changed, tests passing"], ctx: { system: 8, files: 30, talk: 18 } },
      { cmd: "now let us look at the billing bug", out: ["Read 9 files"], ctx: { system: 8, files: 47, talk: 26 }, note: "A second task in the same window. The retry work is now noise for the billing work." },
      { cmd: "summarise what a new session needs to continue the billing work", out: ["Goal, the two files involved, the failing test, and the CLAUDE.md rules that apply."], ctx: { system: 8, files: 47, talk: 30 }, note: "Write the handoff before you clear, not after." },
      { cmd: "/clear", out: ["Conversation cleared."], ctx: { system: 8, files: 4, talk: 0 } },
      { cmd: "paste the handoff", out: ["Read the 2 named files", "Ready."], ctx: { system: 8, files: 11, talk: 3 }, note: "Same knowledge, a quarter of the window. End sessions on purpose rather than when they stop working." },
    ],
  },
  "session-hygiene:codex": {
    panel: "context",
    label: "codex — your-project",
    steps: [
      { cmd: "codex", out: ["Loaded AGENTS.md"], ctx: { system: 9, files: 4, talk: 0 } },
      { cmd: "…two tasks later…", out: ["26 files read"], ctx: { system: 9, files: 50, talk: 28 }, note: "The window fills with work you already finished." },
      { cmd: "write a restart brief for the remaining task", out: ["Goal, files, failing check, applicable rules."], ctx: { system: 9, files: 50, talk: 31 } },
      { cmd: "/new", out: ["Started a new conversation."], ctx: { system: 9, files: 4, talk: 0 } },
      { cmd: "paste the brief", out: ["Ready."], ctx: { system: 9, files: 10, talk: 3 }, note: "A restart is cheap when you have written the brief. It is expensive when you have not." },
    ],
  },

  "tool-allowlists:claude": {
    panel: "tier",
    label: "claude — your-project",
    steps: [
      { cmd: "claude", out: ["Permission mode: default"], tier: "read", note: "Every command prompts. By the tenth prompt you are approving without reading — that is the real risk." },
      { cmd: "npm test", out: ["Allow `npm test`? (y/N)", "› y", "41 passing"], tier: "run" },
      { cmd: "git status", out: ["Allow `git status`? (y/N)", "› y", "On branch main"], tier: "run", note: "Approving a read-only status command is pure ceremony, and ceremony is what trains you to click yes." },
      { cmd: "$EDITOR .claude/settings.json", out: ["allow: Bash(npm test:*), Bash(git status), Bash(git diff:*)"], tier: "edit", note: "Allowlist the safe and repetitive. Name them precisely — a wildcard on git is not the same as git status." },
      { cmd: "npm test", out: ["41 passing"], tier: "run", note: "No prompt." },
      { cmd: "rm -rf dist", out: ["Allow `rm -rf dist`? (y/N)", "› _"], tier: "run", note: "And the prompt you kept is the one that still deserves your attention." },
    ],
  },
  "tool-allowlists:codex": {
    panel: "tier",
    label: "codex — your-project",
    steps: [
      { cmd: "codex --ask-for-approval untrusted", out: ["approval: untrusted — everything asks"], tier: "read" },
      { cmd: "npm test", out: ["Approve? (y/N)", "› y", "41 passing"], tier: "run" },
      { cmd: "/approvals", out: ["approval: on-request", "trusted commands run without prompting"], tier: "run", note: "Codex expresses the same idea as an approval policy rather than a command list." },
      { cmd: "rm -rf dist", out: ["Approve command? (y/N)", "› _"], tier: "run", note: "Irreversible stays gated under every policy worth using." },
    ],
  },

  "sandboxing-your-agent:claude": {
    panel: "tier",
    label: "claude — sandbox",
    steps: [
      { cmd: "pwd && git status --short", out: ["/Users/you/work/main-repo", "M src/api/handlers.ts"], tier: "edit", note: "Uncommitted work in your only checkout. A bad command here costs you the afternoon." },
      { cmd: "git worktree add ../agent-run -b agent/experiment", out: ["Preparing worktree ../agent-run"], tier: "edit", note: "A worktree is a second checkout that shares history. The blast radius is now one directory." },
      { cmd: "cd ../agent-run && claude --permission-mode plan", out: ["cwd: ~/work/agent-run", "Permission mode: plan"], tier: "read", note: "Contained and read-only. Two independent limits, not one." },
      { cmd: "try the migration approach", out: ["Edited 6 files in ~/work/agent-run"], tier: "edit", note: "Nothing it does can reach your main checkout." },
      { cmd: "cd ../main-repo && git status --short", out: ["M src/api/handlers.ts"], tier: "edit", note: "Untouched. That is what containment looks like — not a promise, a directory boundary." },
    ],
  },
  "sandboxing-your-agent:codex": {
    panel: "tier",
    label: "codex — sandbox",
    steps: [
      { cmd: "git worktree add ../agent-run -b agent/experiment", out: ["Preparing worktree ../agent-run"], tier: "edit" },
      { cmd: "cd ../agent-run && codex --sandbox workspace-write", out: ["sandbox: workspace-write", "cwd: ~/work/agent-run"], tier: "edit", note: "workspace-write means this directory and nothing above it. The sandbox enforces it; it is not advice." },
      { cmd: "cat ~/.ssh/id_ed25519", out: ["Blocked: path outside the workspace"], tier: "edit", note: "The boundary is real. This is the difference between a sandbox and an instruction." },
      { cmd: "try the migration approach", out: ["Edited 6 files"], tier: "edit" },
    ],
  },

  "secrets-and-your-agent:claude": {
    panel: "tier",
    label: "claude — your-project",
    steps: [
      { cmd: "why is the payments call returning 401?", out: ["Read .env", "STRIPE_SECRET_KEY=sk_live_51H...", "The key looks malformed."], tier: "read", note: "It solved the question and put a live key in the transcript. Both are now true." },
      { cmd: "…the key is in context, local logs, and any retained history…", out: [], tier: "read", note: "Deleting the message does not unexpose it. You cannot prove every copy is gone." },
      { cmd: "$EDITOR .claude/settings.json", out: ["deny: Read(.env), Read(.env.*), Read(**/*.pem)"], tier: "edit", note: "The fix is structural: make the file unreadable to the agent, not ask it nicely." },
      { cmd: "why is the payments call returning 401?", out: ["Cannot read .env (denied)", "Checked src/payments/client.ts — the key is read at import time, before dotenv loads."], tier: "read", note: "The real bug, found without the secret. It never needed the value — only the code path." },
      { cmd: "stripe keys rotate --key sk_live_51H...", out: ["Rotated. Old key revoked."], tier: "run", note: "And rotate anyway. Exposure is a fact about the key, not about your intentions." },
    ],
  },
  "secrets-and-your-agent:codex": {
    panel: "tier",
    label: "codex — your-project",
    steps: [
      { cmd: "codex --sandbox read-only", out: ["sandbox: read-only"], tier: "read", note: "Read-only does not protect secrets. It can still read .env and put it in context." },
      { cmd: "$EDITOR .gitignore && $EDITOR AGENTS.md", out: ["AGENTS.md: never read .env or *.pem; ask for the variable name instead."], tier: "edit", note: "An instruction is weaker than a deny rule — say so honestly and keep the secrets out of the tree too." },
      { cmd: "why is the payments call returning 401?", out: ["Checked src/payments/client.ts — key read before dotenv loads."], tier: "read", note: "Ask about the code path, never for the value." },
    ],
  },

  "debugging-your-agent:claude": {
    label: "claude — your-project",
    steps: [
      { cmd: "…the agent added a dependency you had banned…", out: ["Added zod", "Edited src/api/signup.ts"], note: "The easy conclusion is that it ignored you. That conclusion ends the investigation." },
      { cmd: "claude --permission-mode plan", out: ["Permission mode: plan"], note: "Diagnose read-only, so you are not making a second wrong change while the cause is unclear." },
      { cmd: "Do not edit. Which instruction or file would have prevented the dependency, and what did you actually read?", out: ["Read CLAUDE.md.", "It says do not add dependencies without asking.", "It does not say where validation lives, and I did not search src/http/ before choosing."], note: "The rule was there. The fact it needed was not." },
      { cmd: "$EDITOR CLAUDE.md", out: ["Added: Validation lives in src/http/validation.ts. Check it before adding any dependency."], note: "Missing context, not a careless model. The repair is a fact, not a scolding." },
    ],
  },
  "debugging-your-agent:codex": {
    label: "codex — your-project",
    steps: [
      { cmd: "codex --sandbox read-only --ask-for-approval untrusted", out: ["sandbox: read-only"], note: "Reconstruct the cause without creating a second diff." },
      { cmd: "Which rule in AGENTS.md applied here, and what did you read before choosing?", out: ["Read AGENTS.md.", "No rule names where validation lives. I did not search src/http/."], note: "Compare what it claims to have read against what is actually in the file." },
      { cmd: "$EDITOR AGENTS.md", out: ["Added the file location."], note: "One-off mistakes belong in the task. Repeated ones belong in the file." },
    ],
  },

  "writing-your-first-skill:claude": {
    panel: "files",
    label: "claude — your-project",
    steps: [
      { cmd: "mkdir -p .claude/skills/release-notes", out: [], files: [".claude/skills/release-notes/"] },
      { cmd: "$EDITOR .claude/skills/release-notes/SKILL.md", out: ["name: release-notes", "description: Use when asked to draft release notes from merged PRs since a tag.", "Procedure: 4 steps. Verification: every entry cites a PR number."], files: [".claude/skills/release-notes/", ".claude/skills/release-notes/SKILL.md"], note: "A trigger the agent can recognise, a procedure it can follow, and a check it can run." },
      { cmd: "claude", out: ["Loaded skill: release-notes"], files: [".claude/skills/release-notes/", ".claude/skills/release-notes/SKILL.md"] },
      { cmd: "draft release notes since v2.3.0", out: ["Using skill: release-notes", "Read 18 merged PRs", "Wrote CHANGELOG.next.md — 11 entries, each citing a PR"], files: [".claude/skills/release-notes/", ".claude/skills/release-notes/SKILL.md", "CHANGELOG.next.md"], note: "It triggered on its own. That is the difference between a skill and a saved prompt." },
      { cmd: "grep -c '#[0-9]' CHANGELOG.next.md", out: ["11"], files: [".claude/skills/release-notes/", ".claude/skills/release-notes/SKILL.md", "CHANGELOG.next.md"], note: "The verification step, run. A skill without one is a hope with a filename." },
    ],
  },
  "writing-your-first-skill:codex": {
    panel: "files",
    label: "codex — your-project",
    steps: [
      { cmd: "$EDITOR AGENTS.md", out: ["Added a Release notes section: when to use, 4 steps, and the PR-citation check."], files: ["AGENTS.md"], note: "Codex keeps durable procedures in AGENTS.md rather than a skills directory." },
      { cmd: "codex", out: ["Loaded AGENTS.md"], files: ["AGENTS.md"] },
      { cmd: "draft release notes since v2.3.0", out: ["Read 18 merged PRs", "Wrote CHANGELOG.next.md — 11 entries with PR numbers"], files: ["AGENTS.md", "CHANGELOG.next.md"] },
      { cmd: "grep -c '#[0-9]' CHANGELOG.next.md", out: ["11"], files: ["AGENTS.md", "CHANGELOG.next.md"], note: "Same contract: a trigger, a procedure, and something you can count afterwards." },
    ],
  },

  "skills-that-compose:claude": {
    panel: "files",
    label: "claude — your-project",
    steps: [
      { cmd: "ls .claude/skills/", out: ["review/", "code-review/", "pr-review/"], files: [".claude/skills/review/", ".claude/skills/code-review/", ".claude/skills/pr-review/"], note: "Three skills whose descriptions all say review. The agent has to guess, and it will guess wrong." },
      { cmd: "review this branch", out: ["Multiple skills matched. Using: review", "…generic output…"], files: [".claude/skills/review/", ".claude/skills/code-review/", ".claude/skills/pr-review/"], note: "Ambiguous triggers do not error. They pick one silently, which is worse." },
      { cmd: "$EDITOR .claude/skills/*/SKILL.md", out: ["diff-review: use on uncommitted changes in the working tree.", "pr-review: use on a GitHub PR by number.", "Deleted the third."], files: [".claude/skills/diff-review/", ".claude/skills/pr-review/"], note: "Distinct triggers, distinct inputs, no overlap. Two skills that compose beat three that collide." },
      { cmd: "review my uncommitted changes", out: ["Using skill: diff-review", "3 findings in 2 files"], files: [".claude/skills/diff-review/", ".claude/skills/pr-review/"], note: "Unambiguous now — and each skill stays narrow enough to be reused inside a larger workflow." },
    ],
  },
  "skills-that-compose:codex": {
    panel: "files",
    label: "codex — your-project",
    steps: [
      { cmd: "grep -n '^## ' AGENTS.md", out: ["12: ## Review", "48: ## Code review", "90: ## Reviewing PRs"], files: ["AGENTS.md"], note: "The same collision, expressed as three overlapping sections." },
      { cmd: "$EDITOR AGENTS.md", out: ["Merged into two: Uncommitted diff review, and PR review by number."], files: ["AGENTS.md"], note: "Scope each procedure by its input. That is what keeps them from competing." },
      { cmd: "review my uncommitted changes", out: ["Applied: uncommitted diff review", "3 findings"], files: ["AGENTS.md"] },
    ],
  },

  "your-agent-workspace:claude": {
    panel: "files",
    label: "claude — your-project",
    steps: [
      { cmd: "ls -a", out: [".git  package.json  src"], files: [], note: "Nothing here configures an agent. Every session starts from zero." },
      { cmd: "$EDITOR CLAUDE.md", out: ["Rules: validation helper, no unapproved dependencies, tests before done."], files: ["CLAUDE.md"] },
      { cmd: "$EDITOR .claude/settings.json", out: ["allow: Bash(npm test:*), Bash(git diff:*)", "deny: Read(.env), Read(**/*.pem)"], files: ["CLAUDE.md", ".claude/settings.json"], note: "Permissions and denials in one place, versioned with the code they govern." },
      { cmd: "mkdir -p .claude/skills/diff-review && $EDITOR .claude/skills/diff-review/SKILL.md", out: ["Wrote the review procedure"], files: ["CLAUDE.md", ".claude/settings.json", ".claude/skills/diff-review/SKILL.md"] },
      { cmd: "git add -A && git commit -m 'Add agent workspace config'", out: ["3 files changed"], files: ["CLAUDE.md", ".claude/settings.json", ".claude/skills/diff-review/SKILL.md"], note: "Committed, so your teammates and your next machine get the same workspace." },
      { cmd: "claude", out: ["Loaded CLAUDE.md, 1 skill, 2 allow rules, 2 deny rules"], files: ["CLAUDE.md", ".claude/settings.json", ".claude/skills/diff-review/SKILL.md"], note: "This is the whole course, assembled: rules, limits, and one packaged procedure." },
    ],
  },
  "your-agent-workspace:codex": {
    panel: "files",
    label: "codex — your-project",
    steps: [
      { cmd: "$EDITOR AGENTS.md", out: ["Rules, plus the review procedure as a section."], files: ["AGENTS.md"] },
      { cmd: "$EDITOR ~/.codex/config.toml", out: ["sandbox_mode = 'workspace-write'", "approval_policy = 'on-request'"], files: ["AGENTS.md"], note: "Codex splits it: project rules in the repo, sandbox and approval defaults in your config." },
      { cmd: "git add AGENTS.md && git commit -m 'Add agent rules'", out: ["1 file changed"], files: ["AGENTS.md"], note: "Commit what the project owns. Machine defaults stay on the machine." },
      { cmd: "codex", out: ["Loaded AGENTS.md", "sandbox: workspace-write"], files: ["AGENTS.md"] },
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
