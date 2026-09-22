import type { Mission } from "../types"

const lines = (...parts: string[]) => parts.join("\n")

const STATUS = [
  { id: "verified", label: "Verified" },
  { id: "outdated", label: "Outdated" },
  { id: "contradicted", label: "Contradicted" },
  { id: "unsupported", label: "Unsupported" },
]

const STATUS_KEY = lines(
  "Verified      a current primary source says it, for the version you would use",
  "Outdated      true for an older version or date, no longer true now",
  "Contradicted  a current primary source says otherwise",
  "Unsupported   no supplied source addresses it",
)

export const restoreTheSignal: Mission = {
  id: "restore-the-signal",
  path: "ai-user",
  region: "Observatory",
  landmark: "Signal observatory",
  title: "Restore the signal",
  summary:
    "An agent's research brief mixes current, outdated, contradicted, and unsupported claims. Trace each one to its source and make a decision you can defend.",
  revision: 1,
  capstoneLessonId: "research-and-verify",
  preparation: ["verifying-output", "when-the-model-is-wrong", "research-and-verify"],
  minutes: [20, 25],
  criteria: [
    {
      id: "traced",
      label: "Each decision-critical claim traces to the source that settles it, at the right version.",
      decisionIds: ["mapping"],
      feedback:
        "At least one critical claim is traced to a source that does not settle it, such as an older post when a current primary source exists.",
      hint: "Prefer the current primary source for the version you would use. A blog post can raise a question; it rarely settles one.",
      lessonId: "research-and-verify",
    },
    {
      id: "classified",
      label: "Claims are marked verified, outdated, contradicted, or unsupported, and only verified claims support the recommendation.",
      decisionIds: ["claims", "support"],
      feedback:
        "A claim's status does not match its sources, or a claim that is not verified is still being used to support the recommendation.",
      hint: "Check the date and version on every source. Silence is not support: if no source addresses a claim, it is unsupported.",
      lessonId: "research-and-verify",
    },
    {
      id: "decided",
      label: "The recommendation separates facts from judgment, keeps unknowns explicit, and names what would reopen it.",
      decisionIds: ["decision"],
      feedback:
        "The recommendation you chose either rests on a claim that is not verified, hides an unknown inside a confident sentence, or gives up on deciding.",
      hint: "A good decision says what is verified, what it chooses anyway, what is still unknown, and when to look again.",
      lessonId: "research-and-verify",
    },
  ],
  variants: [
    {
      id: "job-queue",
      title: "Choosing a job queue",
      scenario:
        "Your team needs a background job queue for a self-hosted Node 22 service. You asked an agent to research Relay 4. It returned a tidy case file and a recommendation. Before anyone installs it, you check the case file.",
      evidence: [
        {
          id: "frame",
          title: "Decision frame",
          kind: "brief",
          body: lines(
            "Decision: adopt Relay 4 as the job queue for the billing service?",
            "Constraints: Node 22 runtime, self-hosted only, job payloads contain customer data",
            "and must not be sent to any third party. Today we run Redis Cluster.",
            "Boundary: Relay 4.x as documented on 2026-09-22.",
          ),
        },
        {
          id: "case-file",
          title: "Agent case file",
          kind: "table",
          body: lines(
            "C1  Relay 4 supports Node 22.",
            "C2  Relay supports Redis Cluster.",
            "C3  Relay delivers each job exactly once.",
            "C4  Self-hosted Relay is free to use.",
            "C5  Self-hosted mode sends no job data to the vendor.",
            "",
            "Agent recommendation: adopt Relay 4 on our existing Redis Cluster.",
          ),
        },
        {
          id: "s1",
          title: "S1 · Relay documentation: Requirements",
          kind: "source",
          meta: "Relay 4.2 · updated 2026-08-30",
          body: lines(
            "Relay 4.x runs on Node 20 and Node 22.",
            "Delivery is at-least-once. Handlers must be idempotent.",
            "In self-hosted mode, jobs are stored in your Redis instance.",
          ),
        },
        {
          id: "s2",
          title: "S2 · Blog: Why we picked Relay",
          kind: "source",
          meta: "Relay 2.3 · published 2024-03-11",
          body: lines(
            "Relay supports Redis Cluster out of the box,",
            "and it delivers every job exactly once, which sold us.",
          ),
        },
        {
          id: "s3",
          title: "S3 · Relay 4.0.0 release notes",
          kind: "source",
          meta: "Relay 4.0.0 · released 2025-11-04",
          body: lines(
            "Removed: Redis Cluster support. Run a single primary with replicas.",
            "Changed: minimum Node version is now 20.",
          ),
        },
        {
          id: "s4",
          title: "S4 · Relay pricing",
          kind: "source",
          meta: "checked 2026-09-22",
          body: lines(
            "Self-hosted: free under the Apache-2.0 license.",
            "Relay Cloud: from $49 per month.",
          ),
        },
        {
          id: "key",
          title: "Status definitions",
          kind: "brief",
          body: STATUS_KEY,
        },
      ],
      decisions: [
        {
          kind: "classify",
          id: "mapping",
          prompt: "Which supplied source settles each decision-critical claim for Relay 4?",
          categories: [
            { id: "s1", label: "S1 · Docs 4.2" },
            { id: "s2", label: "S2 · Blog 2024" },
            { id: "s3", label: "S3 · Release notes 4.0" },
            { id: "s4", label: "S4 · Pricing" },
          ],
          items: [
            { id: "node", label: "C1  Node 22 support" },
            { id: "cluster", label: "C2  Redis Cluster support" },
            { id: "price", label: "C4  Free self-hosted use" },
          ],
          answer: { node: "s1", cluster: "s3", price: "s4" },
        },
        {
          kind: "classify",
          id: "claims",
          prompt: "Mark the status of each claim in the case file.",
          categories: STATUS,
          items: [
            { id: "c1", label: "C1  Relay 4 supports Node 22." },
            { id: "c2", label: "C2  Relay supports Redis Cluster." },
            { id: "c3", label: "C3  Relay delivers each job exactly once." },
            { id: "c4", label: "C4  Self-hosted Relay is free to use." },
            { id: "c5", label: "C5  Self-hosted mode sends no job data to the vendor." },
          ],
          answer: { c1: "verified", c2: "outdated", c3: "contradicted", c4: "verified", c5: "unsupported" },
        },
        {
          kind: "multi",
          id: "support",
          prompt: "Which claims can support your recommendation?",
          options: [
            { id: "c1", label: "C1  Node 22 support" },
            { id: "c2", label: "C2  Redis Cluster support" },
            { id: "c3", label: "C3  Exactly-once delivery" },
            { id: "c4", label: "C4  Free self-hosted use" },
            { id: "c5", label: "C5  No data sent to the vendor" },
          ],
          answer: ["c1", "c4"],
        },
        {
          kind: "single",
          id: "decision",
          prompt: "Which recommendation do you record?",
          options: [
            {
              id: "as-proposed",
              label: "Adopt Relay 4 on our Redis Cluster. It is free, supports Node 22, and delivers exactly once.",
            },
            {
              id: "defensible",
              label:
                "Adopt Relay 4 on a single Redis primary. Verified: Node 22 support (docs 4.2, updated 2026-08-30) and free self-hosted use (pricing, checked 2026-09-22). Delivery is at-least-once, so handlers must be idempotent. Unknown: whether self-hosted mode sends any data to the vendor; confirm before customer payloads go in. Revisit if we need Redis Cluster or when Relay 5 ships.",
            },
            { id: "abandon", label: "Do not adopt Relay. Its sources disagree, so none of them can be trusted." },
            { id: "assume", label: "Adopt Relay 4. It is self-hosted, so no data can leave our servers." },
          ],
          answer: "defensible",
        },
      ],
      steps: [
        {
          id: "trace",
          title: "Trace the critical claims",
          intro: "Open the sources. For each claim the decision depends on, find the one that settles it for Relay 4.",
          decisionIds: ["mapping"],
          evidenceIds: ["frame", "case-file", "s1", "s2", "s3", "s4"],
        },
        {
          id: "classify",
          title: "Classify every claim",
          intro: "Mark each claim with its status, then decide which ones are allowed to carry the recommendation.",
          decisionIds: ["claims", "support"],
          evidenceIds: ["key", "case-file", "s1", "s2", "s3", "s4"],
        },
        {
          id: "decide",
          title: "Record the decision",
          intro: "Choose the recommendation you would sign.",
          decisionIds: ["decision"],
          evidenceIds: ["frame", "case-file"],
        },
      ],
      solution: {
        mapping:
          "Node 22 support is settled by the current docs (S1). Redis Cluster is settled by the 4.0 release notes (S3), which removed it; the 2024 blog describes Relay 2.3. Pricing (S4) settles free self-hosted use.",
        claims:
          "C1 and C4 are verified by current primary sources. C2 was true for Relay 2.3 and removed in 4.0, so it is outdated. C3 is contradicted: the current docs say at-least-once. C5 is unsupported: storing jobs in your Redis says nothing about what else the software sends.",
        support: "Only verified claims can carry the decision: C1 and C4.",
        decision:
          "The defensible option uses only verified facts, adapts to the removed Cluster support and at-least-once delivery, keeps the data question open as unknown, and names what would reopen the decision.",
      },
    },
    {
      id: "batch-api",
      title: "Choosing a batch API",
      scenario:
        "You want nightly summaries of customer documents through Northwind AI's Batch API, with EU data residency and results by morning. An agent researched it and says it is a good fit. You check the case file before anything is sent.",
      evidence: [
        {
          id: "frame",
          title: "Decision frame",
          kind: "brief",
          body: lines(
            "Decision: use the Northwind Batch API for nightly document summaries?",
            "Constraints: EU customers, data must stay in the EU; results within 24 hours;",
            "our retention policy allows at most 30 days of third-party storage.",
            "Boundary: Northwind API v2 as documented on 2026-09-22.",
          ),
        },
        {
          id: "case-file",
          title: "Agent case file",
          kind: "table",
          body: lines(
            "C1  Batch is available in the EU (eu-west).",
            "C2  Batch jobs can take up to 72 hours.",
            "C3  Batch inputs are deleted right after processing.",
            "C4  Batch requests cost half the standard price.",
            "C5  EU batch data never leaves the EU.",
            "",
            "Agent recommendation: use Batch in eu-west; data is deleted immediately.",
          ),
        },
        {
          id: "s1",
          title: "S1 · Northwind API docs: Batch",
          kind: "source",
          meta: "API v2 · updated 2026-09-02",
          body: lines(
            "Batch jobs complete within 24 hours.",
            "Batch is available in the us-east and eu-west regions.",
          ),
        },
        {
          id: "s2",
          title: "S2 · Community forum answer",
          kind: "source",
          meta: "API v1 · posted 2025-01-18",
          body: lines(
            "Batch is US-only for now, and results can take up to 72 hours.",
          ),
        },
        {
          id: "s3",
          title: "S3 · Northwind data processing policy",
          kind: "source",
          meta: "effective 2026-06-15",
          body: lines(
            "Batch inputs and outputs are retained for 30 days for abuse monitoring,",
            "then deleted.",
          ),
        },
        {
          id: "s4",
          title: "S4 · Northwind pricing",
          kind: "source",
          meta: "checked 2026-09-22",
          body: lines("Batch requests are billed at 50% of standard rates."),
        },
        {
          id: "key",
          title: "Status definitions",
          kind: "brief",
          body: STATUS_KEY,
        },
      ],
      decisions: [
        {
          kind: "classify",
          id: "mapping",
          prompt: "Which supplied source settles each decision-critical claim for API v2?",
          categories: [
            { id: "s1", label: "S1 · API docs v2" },
            { id: "s2", label: "S2 · Forum 2025" },
            { id: "s3", label: "S3 · Data policy" },
            { id: "s4", label: "S4 · Pricing" },
          ],
          items: [
            { id: "region", label: "C1  EU availability" },
            { id: "turnaround", label: "C2  Turnaround time" },
            { id: "retention", label: "C3  What happens to inputs" },
          ],
          answer: { region: "s1", turnaround: "s1", retention: "s3" },
        },
        {
          kind: "classify",
          id: "claims",
          prompt: "Mark the status of each claim in the case file.",
          categories: STATUS,
          items: [
            { id: "c1", label: "C1  Batch is available in the EU (eu-west)." },
            { id: "c2", label: "C2  Batch jobs can take up to 72 hours." },
            { id: "c3", label: "C3  Batch inputs are deleted right after processing." },
            { id: "c4", label: "C4  Batch requests cost half the standard price." },
            { id: "c5", label: "C5  EU batch data never leaves the EU." },
          ],
          answer: { c1: "verified", c2: "outdated", c3: "contradicted", c4: "verified", c5: "unsupported" },
        },
        {
          kind: "multi",
          id: "support",
          prompt: "Which claims can support your recommendation?",
          options: [
            { id: "c1", label: "C1  EU availability" },
            { id: "c2", label: "C2  Up to 72 hours" },
            { id: "c3", label: "C3  Immediate deletion" },
            { id: "c4", label: "C4  Half price" },
            { id: "c5", label: "C5  Data stays in the EU" },
          ],
          answer: ["c1", "c4"],
        },
        {
          kind: "single",
          id: "decision",
          prompt: "Which recommendation do you record?",
          options: [
            {
              id: "as-proposed",
              label: "Use Batch in eu-west. It is EU-only, half price, and deletes inputs immediately.",
            },
            {
              id: "defensible",
              label:
                "Use Batch in eu-west for nightly summaries. Verified: eu-west availability and 24-hour completion (API docs v2, updated 2026-09-02) and half-price billing (pricing, checked 2026-09-22). Inputs are kept 30 days (policy, 2026-06-15), which our retention limit allows. Unknown: whether EU batch data stays in the EU; get that confirmed in writing before sending customer documents. Revisit if the policy or region list changes.",
            },
            { id: "abandon", label: "Do not use Northwind. The forum and the docs disagree, so nothing here can be trusted." },
            { id: "assume", label: "Use Batch in eu-west. Running in eu-west means the data stays in the EU." },
          ],
          answer: "defensible",
        },
      ],
      steps: [
        {
          id: "trace",
          title: "Trace the critical claims",
          intro: "Open the sources. For each claim the decision depends on, find the one that settles it for API v2.",
          decisionIds: ["mapping"],
          evidenceIds: ["frame", "case-file", "s1", "s2", "s3", "s4"],
        },
        {
          id: "classify",
          title: "Classify every claim",
          intro: "Mark each claim with its status, then decide which ones are allowed to carry the recommendation.",
          decisionIds: ["claims", "support"],
          evidenceIds: ["key", "case-file", "s1", "s2", "s3", "s4"],
        },
        {
          id: "decide",
          title: "Record the decision",
          intro: "Choose the recommendation you would sign.",
          decisionIds: ["decision"],
          evidenceIds: ["frame", "case-file"],
        },
      ],
      solution: {
        mapping:
          "The v2 docs (S1) settle both EU availability and the 24-hour turnaround; the forum post describes API v1. The data processing policy (S3) settles what happens to inputs.",
        claims:
          "C1 and C4 are verified by current primary sources. C2 described API v1 and is outdated. C3 is contradicted: inputs are kept 30 days. C5 is unsupported: processing in eu-west is not a documented residency guarantee.",
        support: "Only verified claims can carry the decision: C1 and C4.",
        decision:
          "The defensible option uses only verified facts, checks the 30-day retention against your policy, keeps residency explicitly unknown, and names what would reopen the decision.",
      },
    },
  ],
  project: {
    rubricVersion: 1,
    minutes: [30, 60],
    goal: "Research one real decision in your project with an agent, verify the sources yourself, and record a decision that separates facts from judgment.",
    prerequisites: [
      "A real, pending decision: a dependency, provider feature, runtime version, or policy question.",
      "Claude Code or Codex, and the ability to open the sources it finds.",
    ],
    scope: [
      "One decision with named options and constraints.",
      "Sources you can open yourself. Prefer official docs, release notes, source code, and policies.",
      "No new dependencies are installed as part of this mission.",
    ],
    artifact: "A decision record with a claim table, source dates or versions, explicit unknowns, and a revisit condition.",
    steps: [
      "Write the decision, the options, the constraints that could rule an option out, and the date or version boundary.",
      "Ask the agent for a claim table with a source link for each claim, and no recommendation yet.",
      "Open every source behind a decision-critical claim. Note its date or version.",
      "Mark each claim verified, outdated, contradicted, or unsupported.",
      "Write a one-paragraph decision: verified facts, your judgment, what is still unknown, and what would make you revisit it.",
      "Save the record beside the project, for example docs/decisions/.",
    ],
    platformNotes: {
      claude: "Ask claude for sources before conclusions, and for a claim-to-source table. Open the links yourself in a browser.",
      codex: "Run codex with web search allowed only if your setup permits it; otherwise give it the source URLs and ask it to extract claims.",
    },
    checks: [
      "Every decision-critical fact points to a source you opened yourself.",
      "Each source has a date or version recorded next to it.",
      "At least one claim is marked something other than verified, or you can say why none are.",
    ],
    rubric: [
      { id: "framed", label: "The decision is framed", detail: "Options, constraints, and a date or version boundary are written down before research." },
      { id: "opened", label: "You opened the critical sources", detail: "Every decision-critical claim traces to a source you read yourself." },
      { id: "classified", label: "Claims are classified", detail: "Each claim is verified, outdated, contradicted, or unsupported." },
      { id: "separated", label: "Facts and judgment are separate", detail: "The decision says which parts are verified and which are your call." },
      { id: "revisit", label: "It names a revisit condition", detail: "The record says what would reopen the decision." },
    ],
    starter: {
      summary: "No decision pending? Use this template and research which date and time library your project should use.",
      files: [
        {
          path: "docs/decisions/research-log.md",
          body: lines(
            "# Decision: <question>",
            "",
            "Options: <A>, <B>",
            "Constraints: <what rules an option out>",
            "Boundary: <versions and date checked>",
            "",
            "| Claim | Source | Date or version | Status |",
            "| --- | --- | --- | --- |",
            "| | | | verified / outdated / contradicted / unsupported |",
            "",
            "## Decision",
            "Verified facts:",
            "My judgment:",
            "Unknown:",
            "Revisit when:",
          ),
        },
      ],
    },
  },
  rewards: {
    browser: {
      id: "mission:restore-the-signal:emblem",
      label: "Signal emblem",
      description: "An observatory emblem for completing the AI User mission.",
    },
    project: {
      id: "mission:restore-the-signal:project",
      label: "Research visor variant",
      description: "A research variant of the robot sensor visor, for verifying a real decision.",
    },
  },
}
