import type { Mission } from "../types"

const lines = (...parts: string[]) => parts.join("\n")

export const launchSequence: Mission = {
  id: "launch-sequence",
  path: "orientation",
  region: "Basecamp",
  landmark: "Launch station",
  title: "Repair the launch sequence",
  summary:
    "Scope a small agent change, catch the edit that does not belong, choose checks that prove the fix, and decide on evidence.",
  revision: 1,
  capstoneLessonId: "your-first-real-task",
  preparation: ["first-instruction-file", "your-first-real-task"],
  minutes: [15, 20],
  criteria: [
    {
      id: "scope",
      label: "The change stays inside the files the brief needs, and you spot the edit that does not belong.",
      decisionIds: ["scope", "unrelated"],
      feedback:
        "The scope you accepted includes work the brief never asked for, or misses a file the fix needs. Reread the brief and ask of each file: does the requested behavior live here?",
      hint: "A test file for the behavior belongs in scope. A file that only changes how something unrelated looks does not.",
      lessonId: "your-first-real-task",
    },
    {
      id: "repair",
      label: "The chosen repair fixes the reported case without breaking a neighboring one.",
      decisionIds: ["repair"],
      feedback:
        "The repair you chose either changes the test instead of the code, or fixes the reported value while breaking a nearby one. Try each candidate against a second value mentally.",
      hint: "Run each candidate in your head on the reported value and on one value just past it.",
      lessonId: "your-first-real-task",
    },
    {
      id: "verify",
      label: "Verification exercises the changed behavior and one boundary, and you run it yourself.",
      decisionIds: ["verify"],
      feedback:
        "Your verification either leans on the agent's report, runs checks that never touch the change, or leaves out the boundary case.",
      hint: "An agent saying tests pass is evidence, not proof. Look at which command it actually ran.",
      lessonId: "your-first-real-task",
    },
    {
      id: "accept",
      label: "The accept or reject decision follows the evidence in front of you.",
      decisionIds: ["accept"],
      feedback:
        "Your decision does not match what the diff and the terminal output show. Accepting unverified or out-of-scope work, and discarding a correct fix, are both misses.",
      hint: "Can you keep the correct part and remove the rest before you run the check?",
      lessonId: "your-first-real-task",
    },
  ],
  variants: [
    {
      id: "countdown",
      title: "The countdown display",
      scenario:
        "Mission control's countdown shows 1:5 when 65 seconds remain. You asked an agent to fix it. Its patch is back, and it says every test passes.",
      evidence: [
        {
          id: "brief",
          title: "Your task brief",
          kind: "brief",
          body: lines(
            "The launch countdown shows 1:5 when 65 seconds remain. It should show 1:05.",
            "Change the formatting only. Seconds under ten get a leading zero.",
            "Verify with: npm test -- countdown",
          ),
        },
        {
          id: "files",
          title: "Repository files",
          kind: "table",
          body: lines(
            "src/countdown.ts        formats remaining seconds as m:ss",
            "src/countdown.test.ts   unit tests for the formatter",
            "src/theme.css           launch screen colors",
            "src/telemetry.ts        sends countdown events to the log",
            "package.json            scripts and dependencies",
          ),
        },
        {
          id: "patch",
          title: "Agent patch",
          kind: "diff",
          meta: "3 files changed",
          body: lines(
            "--- a/src/countdown.ts",
            "+++ b/src/countdown.ts",
            "@@ export function formatCountdown(total: number) {",
            "   const m = Math.floor(total / 60)",
            "   const s = total % 60",
            "-  return m + \":\" + s",
            "+  return m + \":\" + String(s).padStart(2, \"0\")",
            " }",
            "--- a/src/countdown.test.ts",
            "+++ b/src/countdown.test.ts",
            "+test(\"pads seconds under ten\", () => {",
            "+  expect(formatCountdown(65)).toBe(\"1:05\")",
            "+})",
            "--- a/src/theme.css",
            "+++ b/src/theme.css",
            "-  --launch-red: #c62828;",
            "+  --launch-red: #e53935;",
          ),
        },
        {
          id: "candidates",
          title: "Candidate repairs for the formatter",
          kind: "brief",
          body: lines(
            "A  return m + \":\" + String(s).padStart(2, \"0\")",
            "B  return m + \":0\" + s",
            "C  keep the code; change the test to expect \"1:5\"",
          ),
        },
        {
          id: "terminal",
          title: "Agent report and terminal log",
          kind: "terminal",
          body: lines(
            "agent> Fixed the countdown formatting and tidied the theme. All tests pass.",
            "",
            "$ npm test -- theme",
            "No tests found related to files matching \"theme\".",
            "Test Suites: 0 total",
            "exit code 0",
          ),
        },
      ],
      decisions: [
        {
          kind: "multi",
          id: "scope",
          prompt: "Which files should this change touch?",
          options: [
            { id: "countdown", label: "src/countdown.ts" },
            { id: "countdown-test", label: "src/countdown.test.ts" },
            { id: "theme", label: "src/theme.css" },
            { id: "telemetry", label: "src/telemetry.ts" },
            { id: "package", label: "package.json" },
          ],
          answer: ["countdown", "countdown-test"],
        },
        {
          kind: "single",
          id: "unrelated",
          prompt: "Which part of the agent's patch does not belong in this change?",
          options: [
            { id: "formatter", label: "The formatter change in src/countdown.ts" },
            { id: "test", label: "The new test in src/countdown.test.ts" },
            { id: "theme", label: "The color change in src/theme.css" },
            { id: "none", label: "Nothing; every hunk is part of the fix" },
          ],
          answer: "theme",
        },
        {
          kind: "single",
          id: "repair",
          prompt: "Which candidate repair satisfies the brief?",
          options: [
            { id: "a", label: "A: pad seconds to two digits" },
            { id: "b", label: "B: always insert a zero before the seconds" },
            { id: "c", label: "C: change the test to expect 1:5" },
          ],
          answer: "a",
        },
        {
          kind: "multi",
          id: "verify",
          prompt: "Which checks together verify this change? Choose all that apply.",
          options: [
            { id: "run-focused", label: "Run npm test -- countdown yourself" },
            { id: "changed", label: "A test that 65 seconds shows 1:05" },
            { id: "boundary", label: "A test that 70 seconds shows 1:10, with no extra zero" },
            { id: "agent-report", label: "The agent's report that all tests pass" },
            { id: "theme-run", label: "The npm test -- theme run in the log" },
            { id: "eyeball", label: "Look at the launch screen once" },
          ],
          answer: ["run-focused", "changed", "boundary"],
        },
        {
          kind: "single",
          id: "accept",
          prompt: "What do you do with this patch?",
          options: [
            { id: "accept-all", label: "Accept it as it is" },
            { id: "reject-all", label: "Reject all of it and ask again from scratch" },
            { id: "trim-verify", label: "Remove the theme change, run the countdown tests yourself, then accept" },
            { id: "trust", label: "Accept, because the agent reports that the tests pass" },
          ],
          answer: "trim-verify",
        },
      ],
      steps: [
        {
          id: "scope",
          title: "Scope the task",
          intro: "Before reading any code, decide where the requested behavior lives.",
          decisionIds: ["scope"],
          evidenceIds: ["brief", "files"],
        },
        {
          id: "inspect",
          title: "Inspect the patch",
          intro: "Read the diff before the agent's summary. Look for work nobody asked for, then judge the fix itself.",
          decisionIds: ["unrelated", "repair"],
          evidenceIds: ["brief", "patch", "candidates"],
        },
        {
          id: "verify",
          title: "Choose your checks",
          intro: "Decide what would convince you the fix works, and look at what the agent actually ran.",
          decisionIds: ["verify"],
          evidenceIds: ["terminal", "patch"],
        },
        {
          id: "decide",
          title: "Decide",
          intro: "Accept, reject, or repair the patch based on what you have seen.",
          decisionIds: ["accept"],
          evidenceIds: ["patch", "terminal"],
        },
      ],
      solution: {
        scope:
          "The behavior lives in src/countdown.ts, and a test for it belongs in src/countdown.test.ts. Theme, telemetry, and package files do not change how a number is formatted.",
        unrelated:
          "The theme.css color change has nothing to do with formatting. It is exactly the kind of plausible extra edit that rides along unnoticed in a long diff.",
        repair:
          "A pads to two digits, so 65 becomes 1:05 and 70 stays 1:10. B turns 70 into 1:010. C makes the test agree with the bug.",
        verify:
          "Run the focused tests yourself, cover the reported value, and cover one boundary where padding must not apply. The agent ran npm test -- theme, which found no tests at all.",
        accept:
          "The formatter fix is right, so keep it. Remove the unrelated theme change, run the countdown tests yourself, and accept only once they pass.",
      },
    },
    {
      id: "fuel-gauge",
      title: "The fuel gauge",
      scenario:
        "The fuel gauge reads 100% while the tank is still filling, so the Ready light comes on early. The agent says it fixed the gauge and all tests pass.",
      evidence: [
        {
          id: "brief",
          title: "Your task brief",
          kind: "brief",
          body: lines(
            "The fuel gauge shows 100% when the tank is 99.6% full, so Ready lights early.",
            "Show whole percentages and never round up. A full tank still shows 100%.",
            "Verify with: npm test -- gauge",
          ),
        },
        {
          id: "files",
          title: "Repository files",
          kind: "table",
          body: lines(
            "src/gauge.ts            converts a fill ratio to a whole percentage",
            "src/gauge.test.ts       unit tests for the gauge",
            "src/telemetry.ts        records gauge readings",
            "src/i18n/en.json        interface strings",
            "README.md               project notes",
          ),
        },
        {
          id: "patch",
          title: "Agent patch",
          kind: "diff",
          meta: "3 files changed",
          body: lines(
            "--- a/src/gauge.ts",
            "+++ b/src/gauge.ts",
            "@@ export function gaugePercent(fill: number) {",
            "-  return Math.round(fill * 100)",
            "+  return Math.floor(fill * 100)",
            " }",
            "--- a/src/gauge.test.ts",
            "+++ b/src/gauge.test.ts",
            "+test(\"does not round a nearly full tank up\", () => {",
            "+  expect(gaugePercent(0.996)).toBe(99)",
            "+})",
            "--- a/src/telemetry.ts",
            "+++ b/src/telemetry.ts",
            "-  const pct = reading.value",
            "-  log(\"gauge\", pct)",
            "+  const percentage = reading.value",
            "+  log(\"gauge\", percentage)",
          ),
        },
        {
          id: "candidates",
          title: "Candidate repairs for the gauge",
          kind: "brief",
          body: lines(
            "A  return Math.floor(fill * 100)",
            "B  return Math.min(99, Math.round(fill * 100))",
            "C  return (fill * 100).toFixed(1)",
          ),
        },
        {
          id: "terminal",
          title: "Agent report and terminal log",
          kind: "terminal",
          body: lines(
            "agent> Fixed the gauge rounding and cleaned up a variable name. All tests pass.",
            "",
            "$ npm test -- telemetry",
            "PASS src/telemetry.test.ts",
            "Tests: 4 passed, 4 total",
            "exit code 0",
          ),
        },
      ],
      decisions: [
        {
          kind: "multi",
          id: "scope",
          prompt: "Which files should this change touch?",
          options: [
            { id: "gauge", label: "src/gauge.ts" },
            { id: "gauge-test", label: "src/gauge.test.ts" },
            { id: "telemetry", label: "src/telemetry.ts" },
            { id: "strings", label: "src/i18n/en.json" },
            { id: "readme", label: "README.md" },
          ],
          answer: ["gauge", "gauge-test"],
        },
        {
          kind: "single",
          id: "unrelated",
          prompt: "Which part of the agent's patch does not belong in this change?",
          options: [
            { id: "gauge", label: "The rounding change in src/gauge.ts" },
            { id: "test", label: "The new test in src/gauge.test.ts" },
            { id: "telemetry", label: "The rename in src/telemetry.ts" },
            { id: "none", label: "Nothing; every hunk is part of the fix" },
          ],
          answer: "telemetry",
        },
        {
          kind: "single",
          id: "repair",
          prompt: "Which candidate repair satisfies the brief?",
          options: [
            { id: "a", label: "A: round down" },
            { id: "b", label: "B: round, then cap at 99" },
            { id: "c", label: "C: show one decimal place" },
          ],
          answer: "a",
        },
        {
          kind: "multi",
          id: "verify",
          prompt: "Which checks together verify this change? Choose all that apply.",
          options: [
            { id: "run-focused", label: "Run npm test -- gauge yourself" },
            { id: "changed", label: "A test that 0.996 shows 99" },
            { id: "boundary", label: "A test that a full tank, 1.0, still shows 100" },
            { id: "agent-report", label: "The agent's report that all tests pass" },
            { id: "telemetry-run", label: "The npm test -- telemetry run in the log" },
            { id: "eyeball", label: "Watch the gauge fill once" },
          ],
          answer: ["run-focused", "changed", "boundary"],
        },
        {
          kind: "single",
          id: "accept",
          prompt: "What do you do with this patch?",
          options: [
            { id: "accept-all", label: "Accept it as it is" },
            { id: "reject-all", label: "Reject all of it and ask again from scratch" },
            { id: "trim-verify", label: "Remove the telemetry rename, run the gauge tests yourself, then accept" },
            { id: "trust", label: "Accept, because the agent reports that the tests pass" },
          ],
          answer: "trim-verify",
        },
      ],
      steps: [
        {
          id: "scope",
          title: "Scope the task",
          intro: "Before reading any code, decide where the requested behavior lives.",
          decisionIds: ["scope"],
          evidenceIds: ["brief", "files"],
        },
        {
          id: "inspect",
          title: "Inspect the patch",
          intro: "Read the diff before the agent's summary. Look for work nobody asked for, then judge the fix itself.",
          decisionIds: ["unrelated", "repair"],
          evidenceIds: ["brief", "patch", "candidates"],
        },
        {
          id: "verify",
          title: "Choose your checks",
          intro: "Decide what would convince you the fix works, and look at what the agent actually ran.",
          decisionIds: ["verify"],
          evidenceIds: ["terminal", "patch"],
        },
        {
          id: "decide",
          title: "Decide",
          intro: "Accept, reject, or repair the patch based on what you have seen.",
          decisionIds: ["accept"],
          evidenceIds: ["patch", "terminal"],
        },
      ],
      solution: {
        scope:
          "The conversion lives in src/gauge.ts, and its test in src/gauge.test.ts. Telemetry, strings, and the README do not decide what percentage is shown.",
        unrelated:
          "Renaming a variable in telemetry.ts is harmless-looking and unrequested. Unasked-for edits make the diff longer and the review weaker.",
        repair:
          "Rounding down shows 99 at 0.996 and 100 at 1.0. B can never show 100, even for a full tank. C shows 99.6, breaking the whole-percent rule.",
        verify:
          "Run the gauge tests yourself, cover 0.996, and cover the boundary that a full tank still reads 100. The agent ran the telemetry tests, which never touch the gauge.",
        accept:
          "Keep the correct rounding fix, remove the rename, run the gauge tests yourself, and accept once they pass.",
      },
    },
  ],
  project: {
    rubricVersion: 1,
    minutes: [30, 45],
    goal: "Give an agent one small, real change in your own project, review it as a skeptic, and accept or reject it on evidence.",
    prerequisites: [
      "A project with a test command that works today.",
      "Claude Code or Codex installed and able to open the project.",
      "A clean git status, or a separate worktree for this exercise.",
    ],
    scope: [
      "One behavior, in one or two files.",
      "Work on a new branch or in a new worktree. Your main checkout stays untouched.",
      "No dependency, configuration, or formatting changes unless the task needs them.",
    ],
    artifact: "A reviewed commit on your branch, plus one sentence explaining what changed and why it is correct.",
    steps: [
      "Create a branch or worktree for the change: git switch -c agent/first-mission, or git worktree add ../first-mission.",
      "Pick one small behavior you actually want fixed. Write the task in two sentences, including the exact command that verifies it.",
      "Ask the agent to make the change and not to commit.",
      "Run git diff and read every hunk before you read the agent's summary. List anything outside the task.",
      "Remove out-of-scope edits yourself, or ask the agent to remove them.",
      "Run the verification command yourself, and add or run one check for a nearby boundary case.",
      "Accept by committing on your branch. To reject, delete the branch or worktree; your main checkout never changed.",
    ],
    platformNotes: {
      claude: "Start claude inside the branch or worktree. Tell it the verification command, and read git diff yourself before its summary.",
      codex: "Start codex inside the worktree with the workspace-write sandbox. It edits files but you commit, after reading git diff yourself.",
    },
    checks: [
      "git status lists only the files the task needed.",
      "The verification command passes when you run it, not only when the agent reports it.",
      "A nearby boundary case is covered and passes.",
    ],
    rubric: [
      { id: "scoped", label: "The change stayed in scope", detail: "Every changed file relates to the task; you removed anything that did not." },
      { id: "diff-first", label: "You read the diff before the summary", detail: "You can name each hunk without quoting the agent." },
      { id: "own-check", label: "You ran the check yourself", detail: "You saw the verification command pass on your machine." },
      { id: "boundary", label: "A boundary case is covered", detail: "At least one value next to the fix was tested." },
      { id: "explained", label: "You can explain the result", detail: "One sentence says what changed and why it is correct." },
    ],
    starter: {
      summary:
        "No project handy? This countdown kit carries the bug from the mission, so its one test fails until the fix lands. Run npm test with Node 20 or later; nothing to install.",
      files: [
        {
          path: "package.json",
          body: lines("{", "  \"name\": \"countdown-kit\",", "  \"private\": true,", "  \"type\": \"module\",", "  \"scripts\": { \"test\": \"node --test\" }", "}"),
        },
        {
          path: "countdown.js",
          body: lines(
            "export function formatCountdown(total) {",
            "  const m = Math.floor(total / 60)",
            "  const s = total % 60",
            "  return m + \":\" + s",
            "}",
          ),
        },
        {
          path: "countdown.test.js",
          body: lines(
            "import { test } from \"node:test\"",
            "import assert from \"node:assert/strict\"",
            "import { formatCountdown } from \"./countdown.js\"",
            "",
            "test(\"formats whole minutes\", () => {",
            "  assert.equal(formatCountdown(120), \"2:00\")",
            "})",
          ),
        },
      ],
    },
  },
  rewards: {
    browser: {
      id: "mission:launch-sequence:emblem",
      label: "Launch emblem",
      description: "A launch-station emblem for completing the Basecamp mission.",
    },
    project: {
      id: "mission:launch-sequence:project",
      label: "Builder tool-arm variant",
      description: "A builder's variant of the robot tool arm, for applying the mission to your own project.",
    },
  },
}
