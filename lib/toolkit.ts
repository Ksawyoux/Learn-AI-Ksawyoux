/**
 * The working toolkit — the plugins and skills actually installed and in daily
 * use, not a survey of what exists.
 *
 * Every field here is transcribed from the local install: `description` is the
 * plugin's own manifest text, `version` and `marketplace` come from
 * ~/.claude/plugins/installed_plugins.json, and `repo` from
 * known_marketplaces.json. Nothing is paraphrased into a claim the plugin does
 * not make about itself, so this file can be regenerated from a machine rather
 * than rewritten by hand.
 */

export const TOOLKIT_CATEGORIES = [
  "design",
  "planning",
  "review",
  "integration",
  "meta",
] as const

export type ToolkitCategory = (typeof TOOLKIT_CATEGORIES)[number]

export type ToolkitEntry = {
  id: string
  name: string
  category: ToolkitCategory
  /** The plugin's own manifest description, transcribed verbatim. */
  description: string
  /** Why it earns a place in a daily loop — the editorial half. */
  why: string
  /** What it is actually reached for, concretely. */
  usedFor: string[]
  marketplace: string
  repo: string
  version: string | null
  /** Commands to run in Claude Code, in order. */
  install: string[]
}

export const TOOLKIT_CATEGORY_LABELS: Record<ToolkitCategory, string> = {
  design: "Design",
  planning: "Planning",
  review: "Review",
  integration: "Integration",
  meta: "Meta",
}

const OFFICIAL = "claude-plugins-official"
const OFFICIAL_REPO = "anthropics/claude-plugins-official"

export const TOOLKIT: ToolkitEntry[] = [
  {
    id: "impeccable",
    name: "Impeccable",
    category: "design",
    description:
      "Design fluency for frontend development. 1 skill with 23 commands (/impeccable polish, /impeccable audit, /impeccable critique, etc.) and curated anti-pattern detection.",
    why: "Turns “make it look better” into a named command with a defined output. The detector hook runs after UI edits, so design drift gets caught at write time rather than at review time.",
    usedFor: [
      "Running a design pass with a specific intent — polish, quieter, bolder, distill",
      "Auditing accessibility, responsive behavior, and performance on a surface",
      "Keeping DESIGN.md and its token sidecar honest as the UI changes",
    ],
    marketplace: "impeccable",
    repo: "pbakaus/impeccable",
    version: "4.1.1",
    install: [
      "/plugin marketplace add pbakaus/impeccable",
      "/plugin install impeccable@impeccable",
    ],
  },
  {
    id: "superpowers",
    name: "Superpowers",
    category: "planning",
    description:
      "Core skills library for Claude Code: TDD, debugging, collaboration patterns, and proven techniques",
    why: "The process layer. It forces the order — brainstorm the shape, write the plan, then execute it — instead of letting a request jump straight to a diff.",
    usedFor: [
      "brainstorming before any feature, to pin down what is actually wanted",
      "writing-plans to turn a spec into bite-sized, testable tasks",
      "systematic-debugging to find a root cause instead of guess-and-check",
    ],
    marketplace: OFFICIAL,
    repo: OFFICIAL_REPO,
    version: "6.3.0",
    install: [`/plugin install superpowers@${OFFICIAL}`],
  },
  {
    id: "caveman",
    name: "Caveman",
    category: "meta",
    description:
      "Ultra-compressed communication mode. Cuts 65% of output tokens (measured) while keeping full technical accuracy by speaking like a caveman.",
    why: "A token-budget decision rather than a style preference. Substance survives compression; the connective tissue does not, and you pay for every word of it.",
    usedFor: [
      "Cutting response length on long sessions without losing technical detail",
      "Switching intensity per task with /caveman lite|full|ultra",
      "Keeping written deliverables in normal prose while chat stays terse",
    ],
    marketplace: "caveman",
    repo: "JuliusBrussee/caveman",
    version: null,
    install: [
      "/plugin marketplace add JuliusBrussee/caveman",
      "/plugin install caveman@caveman",
    ],
  },
  {
    id: "ui-ux-pro-max",
    name: "UI/UX Pro Max",
    category: "design",
    description:
      "UI/UX design intelligence. 50 styles, 21 palettes, 50 font pairings, 20 charts, 9 stacks (React, Next.js, Vue, Svelte, SwiftUI, React Native, Flutter, Tailwind, shadcn/ui).",
    why: "A reference library for the decisions design tools leave to taste — which palette, which font pairing, which chart for this data shape.",
    usedFor: [
      "Choosing a style direction and palette before writing any CSS",
      "Font pairing without defaulting to the same two families",
      "Picking a chart type that matches the question being asked",
    ],
    marketplace: "ui-ux-pro-max-skill",
    repo: "nextlevelbuilder/ui-ux-pro-max-skill",
    version: "2.0.1",
    install: [
      "/plugin marketplace add nextlevelbuilder/ui-ux-pro-max-skill",
      "/plugin install ui-ux-pro-max@ui-ux-pro-max-skill",
    ],
  },
  {
    id: "frontend-design",
    name: "Frontend Design",
    category: "design",
    description: "Frontend design skill for UI/UX implementation",
    why: "The counterweight to templated defaults. It pushes for a deliberate aesthetic direction rather than the stock component look every scaffold ships with.",
    usedFor: [
      "Establishing visual direction on a new surface",
      "Reshaping an existing UI that reads as generic",
      "Typography and hierarchy decisions with a stated point of view",
    ],
    marketplace: OFFICIAL,
    repo: OFFICIAL_REPO,
    version: null,
    install: [`/plugin install frontend-design@${OFFICIAL}`],
  },
  {
    id: "plannotator",
    name: "Plannotator",
    category: "planning",
    description:
      "Interactive Plan Review: Mark up and refine your plans using a UI, easily share for team collaboration, automatically integrates with plan mode hooks.",
    why: "Redirecting a plan is far cheaper than rejecting a large diff. This puts the plan in a UI you can mark up instead of describing changes in prose.",
    usedFor: [
      "Annotating a plan before approving it for execution",
      "Sharing a plan for review outside the terminal",
      "Hooking into plan mode so review happens automatically",
    ],
    marketplace: "plannotator",
    repo: "backnotprop/plannotator",
    version: "0.27.4",
    install: [
      "/plugin marketplace add backnotprop/plannotator",
      "/plugin install plannotator@plannotator",
    ],
  },
  {
    id: "code-review",
    name: "Code Review",
    category: "review",
    description:
      "Automated code review for pull requests using multiple specialized agents with confidence-based scoring",
    why: "Several specialized reviewers disagreeing usefully beats one generalist pass. Confidence scoring is what keeps the output triageable instead of a wall of nits.",
    usedFor: [
      "Reviewing a branch or PR before it lands",
      "Catching security and correctness issues a single pass misses",
      "Getting findings ranked rather than dumped",
    ],
    marketplace: OFFICIAL,
    repo: OFFICIAL_REPO,
    version: null,
    install: [`/plugin install code-review@${OFFICIAL}`],
  },
  {
    id: "coderabbit",
    name: "CodeRabbit",
    category: "review",
    description: "AI-powered code review in Claude Code, powered by CodeRabbit",
    why: "A second reviewer from outside the session that produced the code. An implementer auditing its own work is the one review that reliably finds nothing.",
    usedFor: [
      "An independent review pass on a diff",
      "Cross-checking findings from the local review agents",
    ],
    marketplace: OFFICIAL,
    repo: OFFICIAL_REPO,
    version: "1.1.1",
    install: [`/plugin install coderabbit@${OFFICIAL}`],
  },
  {
    id: "playwright",
    name: "Playwright",
    category: "review",
    description:
      "Browser automation and end-to-end testing MCP server by Microsoft. Enables Claude to interact with web pages, take screenshots, fill forms, click elements, and perform automated browser testing workflows.",
    why: "The difference between asserting a UI works and measuring that it does. Computed styles and bounding boxes settle layout arguments that reading the stylesheet cannot.",
    usedFor: [
      "Measuring real geometry — overflow, alignment, element bounds",
      "Screenshotting a surface at several widths and in both themes",
      "Driving end-to-end flows against a running build",
    ],
    marketplace: OFFICIAL,
    repo: OFFICIAL_REPO,
    version: null,
    install: [`/plugin install playwright@${OFFICIAL}`],
  },
  {
    id: "figma",
    name: "Figma",
    category: "integration",
    description:
      "Plugin that includes the Figma MCP server and Skills for common workflows",
    why: "Moves designs in both directions — read a file into code, or push a built page back into Figma — so the design file and the repo stop drifting apart.",
    usedFor: [
      "Implementing a Figma design as real code",
      "Pushing an existing page or component back into Figma",
      "Mapping components to code with Code Connect",
    ],
    marketplace: OFFICIAL,
    repo: OFFICIAL_REPO,
    version: "2.2.95",
    install: [`/plugin install figma@${OFFICIAL}`],
  },
  {
    id: "github",
    name: "GitHub",
    category: "integration",
    description:
      "Official GitHub MCP server for repository management. Create issues, manage pull requests, review code, search repositories, and interact with GitHub's full API directly from Claude Code.",
    why: "Keeps issues and pull requests in the same session as the code that caused them, instead of a browser tab and a context switch.",
    usedFor: [
      "Opening and updating pull requests without leaving the terminal",
      "Filing issues with the diff still in context",
      "Searching across repositories",
    ],
    marketplace: OFFICIAL,
    repo: OFFICIAL_REPO,
    version: null,
    install: [`/plugin install github@${OFFICIAL}`],
  },
  {
    id: "skill-creator",
    name: "Skill Creator",
    category: "meta",
    description:
      "Create new skills, improve existing skills, and measure skill performance. Use when users want to create a skill from scratch, update or optimize an existing skill, run evals to test a skill, or benchmark skill performance with variance analysis.",
    why: "The answer to asking for the same thing twice. Repetitive manual work is a bug, and this is the tool that turns the third request into a skill.",
    usedFor: [
      "Turning a repeated workflow into an installable skill",
      "Running evals to check a skill actually triggers when it should",
      "Tightening a skill description so it stops firing on the wrong tasks",
    ],
    marketplace: OFFICIAL,
    repo: OFFICIAL_REPO,
    version: null,
    install: [`/plugin install skill-creator@${OFFICIAL}`],
  },
]
