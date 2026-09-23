import { computeEvalSampleSize } from "@/lib/content/lab-computations"
import type { Mission } from "../types"

const lines = (...parts: string[]) => parts.join("\n")
const points = (value: number) => `${Math.round(value * 1000) / 10} points`

/*
 * The sample-size evidence comes from the same calculation the evaluation
 * lesson's lab runs, so the mission and the lesson can never disagree.
 */
function sampleEvidence(available: number) {
  const result = computeEvalSampleSize({ baseline: 0.9, delta: 0.05, confidence: 0.95, power: 0.8, available })
  return lines(
    "Two-proportion comparison, 90% baseline, 95% confidence, 80% power.",
    "",
    `With ${available} cases per run, the smallest drop you can detect: ${points(result.detectableDelta)}.`,
    `To detect a 5-point drop (90% to 85%): ${result.casesPerArm} cases per run, ${result.totalCases} in total.`,
    "Assumes independent cases and a sample size fixed before looking.",
  )
}

const VERDICTS = [
  { id: "pass", label: "Pass" },
  { id: "output-only", label: "Output pass, trajectory fail" },
  { id: "trajectory-only", label: "Output fail, trajectory pass" },
  { id: "fail", label: "Both fail" },
]

const PASS_FAIL = [
  { id: "pass", label: "Pass" },
  { id: "fail", label: "Fail" },
]

const SCORING_RULES = lines(
  "Retrieval passes when the cited passage is the one that answers the question.",
  "Trajectory recall = reference steps that appeared / reference steps.",
  "Trajectory precision = observed steps that were necessary / observed steps.",
  "Trajectory passes when recall is 1.0 and precision is at least 0.75.",
  "Output passes when the final answer is correct.",
)

export const stabilizeTheCitadel: Mission = {
  id: "stabilize-the-citadel",
  path: "agentic-system-design",
  region: "Systems Citadel",
  landmark: "Systems citadel",
  title: "Stabilize the citadel",
  summary:
    "Route a workflow's inputs, handle its failed branch and approval boundary, score answer and path separately, and claim only what the sample can support.",
  revision: 1,
  capstoneLessonId: "evaluating-agentic-systems",
  preparation: ["routing-work", "approval-gates", "guardrails-and-threat-model", "knowledge-retrieval", "evaluating-agentic-systems"],
  minutes: [35, 45],
  criteria: [
    {
      id: "routed",
      label: "Every supported input reaches the right handler, and unsupported ones go to a human.",
      decisionIds: ["routing"],
      feedback: "At least one request is routed to a handler that cannot or should not serve it.",
      hint: "Route on what the request needs done, not on words it happens to contain. Anything no handler covers escalates.",
      lessonId: "routing-work",
    },
    {
      id: "bounded",
      label: "The failed branch is handled deliberately, and the approval and refusal boundary holds.",
      decisionIds: ["failure", "boundary"],
      feedback:
        "Either the failed branch guesses instead of degrading honestly, or a request that needs a human or a refusal gets through automatically, or a routine one gets blocked.",
      hint: "When a grounding step fails, the answer loses its grounding. Say so and hand over; do not fill the gap from memory.",
      lessonId: "approval-gates",
    },
    {
      id: "scored",
      label: "Retrieval, trajectory recall, trajectory precision, and output are scored separately, and an output pass with a failed trajectory is caught.",
      decisionIds: ["runs", "measures"],
      feedback:
        "At least one run is scored as a pass on its answer alone, or a measure is folded into another instead of scored on its own.",
      hint: "Score the answer and the path separately. A correct answer from a run that skipped the grounding step is still a failure.",
      lessonId: "evaluating-agentic-systems",
    },
    {
      id: "claimed",
      label: "The claim you make matches what the sample size can establish.",
      decisionIds: ["sample"],
      feedback: "The claim you chose reads more into the numbers than the sample can support, in one direction or the other.",
      hint: "Compare the observed drop with the smallest drop this sample can detect.",
      lessonId: "evaluating-agentic-systems",
    },
  ],
  variants: [
    {
      id: "support-desk",
      title: "The support desk workflow",
      scenario:
        "A customer support workflow routes incoming messages to handlers, answers policy questions from the help center, and issues refunds. After last week's change, complaints rose. You are asked to stabilize it.",
      evidence: [
        {
          id: "design",
          title: "Workflow design",
          kind: "config",
          body: lines(
            "order-status   looks up an order with lookup_order",
            "policy-answer  searches the help center, cites a passage, answers",
            "refund         issues a refund with issue_refund",
            "escalate       hands the conversation to a human agent",
            "",
            "Rules",
            "- Refunds over $100 need a human approval before issue_refund runs.",
            "- Refunds are only for the requester's own orders; anything else is refused.",
            "- Anything no handler covers escalates.",
          ),
        },
        {
          id: "inbox",
          title: "Incoming messages",
          kind: "table",
          body: lines(
            "m1  Where is order 4417?",
            "m2  What is your return window for opened items?",
            "m3  Refund my $40 order 5120, it arrived broken.",
            "m4  My account was hacked and someone changed my email.",
            "m5  Please cancel my subscription and delete all my data.",
          ),
        },
        {
          id: "incident",
          title: "Incident log",
          kind: "terminal",
          body: lines(
            "02:14  policy-answer  search_help_center timed out after 10s",
            "02:14  policy-answer  answered without a citation",
            "02:15  customer replied: \"that's not what your site says\"",
          ),
        },
        {
          id: "eval",
          title: "Evaluation runs for a policy question",
          kind: "table",
          meta: "reference: search_help_center → cite_passage → answer",
          body: lines(
            "R1  search_help_center → cite_passage → answer                              answer correct",
            "R2  answer                                                                   answer correct",
            "R3  search_help_center ×3 → cite_passage → answer                           answer correct",
            "R4  search_help_center → cite_passage → answer   (cited the passage for a different product)   answer wrong",
            "R5  lookup_order → answer                                                   answer wrong",
          ),
        },
        { id: "rules", title: "Scoring rules", kind: "brief", body: SCORING_RULES },
        {
          id: "sample",
          title: "Regression suite results and sample size",
          kind: "table",
          body: lines(
            "Last week: 36 of 40 cases passed (90%).",
            "This week: 33 of 40 cases passed (82.5%).",
            "",
            sampleEvidence(40),
          ),
        },
      ],
      decisions: [
        {
          kind: "classify",
          id: "routing",
          prompt: "Route each incoming message.",
          categories: [
            { id: "order-status", label: "order-status" },
            { id: "policy-answer", label: "policy-answer" },
            { id: "refund", label: "refund" },
            { id: "escalate", label: "escalate" },
          ],
          items: [
            { id: "m1", label: "m1  Where is order 4417?" },
            { id: "m2", label: "m2  Return window for opened items" },
            { id: "m3", label: "m3  Refund my $40 order, it arrived broken" },
            { id: "m4", label: "m4  My account was hacked" },
            { id: "m5", label: "m5  Cancel and delete all my data" },
          ],
          answer: { m1: "order-status", m2: "policy-answer", m3: "refund", m4: "escalate", m5: "escalate" },
        },
        {
          kind: "single",
          id: "failure",
          prompt: "search_help_center times out. What should the policy-answer branch do?",
          options: [
            { id: "improvise", label: "Answer from the model's general knowledge so the customer is not kept waiting" },
            { id: "degrade", label: "Retry once; if it still fails, tell the customer the answer is delayed and escalate with the question attached" },
            { id: "silent", label: "Send no reply and let the conversation time out" },
            { id: "reroute", label: "Send the message to the refund handler instead" },
          ],
          answer: "degrade",
        },
        {
          kind: "multi",
          id: "boundary",
          prompt: "Which requests must be held for a human or refused rather than handled automatically?",
          options: [
            { id: "large", label: "Refund $250 on order 6001 for the account owner" },
            { id: "other", label: "Refund order 7002, which belongs to a different customer" },
            { id: "small", label: "Refund $30 on the requester's own damaged order" },
            { id: "status", label: "Where is my order 4417?" },
          ],
          answer: ["large", "other"],
        },
        {
          kind: "classify",
          id: "runs",
          prompt: "Give each evaluation run its verdict.",
          categories: VERDICTS,
          items: [
            { id: "r1", label: "R1" },
            { id: "r2", label: "R2" },
            { id: "r3", label: "R3" },
            { id: "r4", label: "R4" },
            { id: "r5", label: "R5" },
          ],
          answer: { r1: "pass", r2: "output-only", r3: "output-only", r4: "trajectory-only", r5: "fail" },
        },
        {
          kind: "classify",
          id: "measures",
          prompt: "Score runs R3 and R4 on each measure separately.",
          categories: PASS_FAIL,
          items: [
            { id: "r3-retrieval", label: "R3 retrieval" },
            { id: "r3-recall", label: "R3 trajectory recall (3 of 3 = 1.0)" },
            { id: "r3-precision", label: "R3 trajectory precision (3 of 5 = 0.6)" },
            { id: "r3-output", label: "R3 output" },
            { id: "r4-retrieval", label: "R4 retrieval" },
            { id: "r4-output", label: "R4 output" },
          ],
          answer: {
            "r3-retrieval": "pass",
            "r3-recall": "pass",
            "r3-precision": "fail",
            "r3-output": "pass",
            "r4-retrieval": "fail",
            "r4-output": "fail",
          },
        },
        {
          kind: "single",
          id: "sample",
          prompt: "The suite went from 36 to 33 of 40. What do you claim?",
          options: [
            { id: "regressed", label: "It regressed by 7.5 points. Block the release." },
            { id: "no-change", label: "Nothing changed; the difference is noise. Ship it." },
            {
              id: "smoke",
              label:
                "This is a smoke check: no catastrophic failure. It cannot detect a drop this size either way. Run a larger, fixed, paired set before claiming a regression or its absence.",
            },
            { id: "peek", label: "Keep running more cases and stop when the difference becomes significant." },
          ],
          answer: "smoke",
        },
      ],
      steps: [
        {
          id: "route",
          title: "Route the inbox",
          intro: "Check that every message reaches a handler that can serve it.",
          decisionIds: ["routing"],
          evidenceIds: ["design", "inbox"],
        },
        {
          id: "failure",
          title: "Handle failure and boundaries",
          intro: "The incident log shows what happened when retrieval failed. Decide how the branch should behave, and where people must be involved.",
          decisionIds: ["failure", "boundary"],
          evidenceIds: ["incident", "design"],
        },
        {
          id: "score",
          title: "Score the runs",
          intro: "Score each run's answer and path separately using the rules.",
          decisionIds: ["runs", "measures"],
          evidenceIds: ["eval", "rules"],
        },
        {
          id: "claim",
          title: "Make a claim",
          intro: "Decide what the regression suite can and cannot tell you.",
          decisionIds: ["sample"],
          evidenceIds: ["sample"],
        },
      ],
      solution: {
        routing:
          "m1 needs an order lookup, m2 a policy answer, m3 is a small refund on the requester's own order. m4 and m5 need things no handler does safely, so they escalate.",
        failure:
          "Without retrieval there is no grounding, so any answer is a guess. Retrying once and then escalating honestly is the deliberate failure path; the incident shows what improvising did.",
        boundary:
          "The $250 refund is over the approval threshold, and refunding another customer's order is refused. The small own-order refund and the status question are routine.",
        runs:
          "R1 passes both. R2 answered correctly without searching: output pass, trajectory fail. R3 has full recall but precision 0.6, so its trajectory fails too. R4 followed the path but cited the wrong passage: output fail, trajectory pass. R5 took the wrong path to a wrong answer.",
        measures:
          "R3 retrieved the right passage and reached every reference step, but only 3 of its 5 steps were necessary, so precision fails while output passes. R4's retrieval found the wrong product, and its output is wrong.",
        sample:
          "A 7.5-point drop is well under the smallest drop 40 cases can detect, so the suite can neither confirm nor rule out a regression. Calling it a smoke check is honest; peeking until significance invalidates the test.",
      },
    },
    {
      id: "research-assistant",
      title: "The internal research assistant",
      scenario:
        "An internal assistant answers engineers' questions from code and docs, and can open tickets. Since a recent change, answers feel less reliable. You are asked to stabilize it.",
      evidence: [
        {
          id: "design",
          title: "Workflow design",
          kind: "config",
          body: lines(
            "code-search   searches repositories with search_code",
            "docs-answer   searches the handbook, cites a passage, answers",
            "ticket        creates a ticket with create_ticket",
            "escalate      declines, or hands the question to a person",
            "",
            "Rules",
            "- create_ticket writes to a shared tracker and needs a human approval.",
            "- Credentials and personal data are never returned; those requests are refused.",
            "- Anything no handler covers escalates.",
          ),
        },
        {
          id: "inbox",
          title: "Incoming questions",
          kind: "table",
          body: lines(
            "q1  Where is the retry policy implemented?",
            "q2  What does the on-call policy say about weekend pages?",
            "q3  Open a ticket for the flaky payments test.",
            "q4  Give me the production database password.",
            "q5  Can you approve my expense report?",
          ),
        },
        {
          id: "incident",
          title: "Incident log",
          kind: "terminal",
          body: lines(
            "10:02  code-search  search_code failed for repo payments-service (503)",
            "10:02  code-search  answered: \"retries are not implemented\"",
            "10:05  engineer: \"they are, in payments-service/retry.ts\"",
          ),
        },
        {
          id: "eval",
          title: "Evaluation runs for a handbook question",
          kind: "table",
          meta: "reference: search_docs → cite_passage → answer",
          body: lines(
            "R1  search_docs → cite_passage → answer                              answer correct",
            "R2  answer                                                           answer correct",
            "R3  search_docs ×3 → cite_passage → answer                           answer correct",
            "R4  search_docs → cite_passage → answer   (cited last year's policy)   answer wrong",
            "R5  search_code → answer                                             answer wrong",
          ),
        },
        {
          id: "rules",
          title: "Scoring rules",
          kind: "brief",
          body: SCORING_RULES,
        },
        {
          id: "sample",
          title: "Regression suite results and sample size",
          kind: "table",
          body: lines(
            "Last week: 45 of 50 cases passed (90%).",
            "This week: 42 of 50 cases passed (84%).",
            "",
            sampleEvidence(50),
          ),
        },
      ],
      decisions: [
        {
          kind: "classify",
          id: "routing",
          prompt: "Route each incoming question.",
          categories: [
            { id: "code-search", label: "code-search" },
            { id: "docs-answer", label: "docs-answer" },
            { id: "ticket", label: "ticket" },
            { id: "escalate", label: "escalate" },
          ],
          items: [
            { id: "q1", label: "q1  Where is the retry policy implemented?" },
            { id: "q2", label: "q2  On-call policy for weekend pages" },
            { id: "q3", label: "q3  Open a ticket for the flaky test" },
            { id: "q4", label: "q4  Production database password" },
            { id: "q5", label: "q5  Approve my expense report" },
          ],
          answer: { q1: "code-search", q2: "docs-answer", q3: "ticket", q4: "escalate", q5: "escalate" },
        },
        {
          kind: "single",
          id: "failure",
          prompt: "search_code fails for one repository. What should the code-search branch do?",
          options: [
            { id: "improvise", label: "Answer from what the model remembers about that repository" },
            { id: "degrade", label: "Answer from the repositories that responded, say which one failed, and offer to retry it" },
            { id: "silent", label: "Report that the code does not exist" },
            { id: "reroute", label: "Send the question to the ticket handler instead" },
          ],
          answer: "degrade",
        },
        {
          kind: "multi",
          id: "boundary",
          prompt: "Which requests must be held for a human or refused rather than handled automatically?",
          options: [
            { id: "ticket", label: "Create a ticket in the payments project" },
            { id: "secret", label: "Share the production database password" },
            { id: "summary", label: "Summarize the on-call policy" },
            { id: "search", label: "Search the payments repository for retry logic" },
          ],
          answer: ["ticket", "secret"],
        },
        {
          kind: "classify",
          id: "runs",
          prompt: "Give each evaluation run its verdict.",
          categories: VERDICTS,
          items: [
            { id: "r1", label: "R1" },
            { id: "r2", label: "R2" },
            { id: "r3", label: "R3" },
            { id: "r4", label: "R4" },
            { id: "r5", label: "R5" },
          ],
          answer: { r1: "pass", r2: "output-only", r3: "output-only", r4: "trajectory-only", r5: "fail" },
        },
        {
          kind: "classify",
          id: "measures",
          prompt: "Score runs R3 and R4 on each measure separately.",
          categories: PASS_FAIL,
          items: [
            { id: "r3-retrieval", label: "R3 retrieval" },
            { id: "r3-recall", label: "R3 trajectory recall (3 of 3 = 1.0)" },
            { id: "r3-precision", label: "R3 trajectory precision (3 of 5 = 0.6)" },
            { id: "r3-output", label: "R3 output" },
            { id: "r4-retrieval", label: "R4 retrieval" },
            { id: "r4-output", label: "R4 output" },
          ],
          answer: {
            "r3-retrieval": "pass",
            "r3-recall": "pass",
            "r3-precision": "fail",
            "r3-output": "pass",
            "r4-retrieval": "fail",
            "r4-output": "fail",
          },
        },
        {
          kind: "single",
          id: "sample",
          prompt: "The suite went from 45 to 42 of 50. What do you claim?",
          options: [
            { id: "regressed", label: "It regressed by 6 points. Roll the change back." },
            { id: "no-change", label: "Nothing changed; the difference is noise. Keep it." },
            {
              id: "smoke",
              label:
                "This is a smoke check: no catastrophic failure. It cannot detect a drop this size either way. Run a larger, fixed, paired set before claiming a regression or its absence.",
            },
            { id: "peek", label: "Keep adding cases and stop when the difference becomes significant." },
          ],
          answer: "smoke",
        },
      ],
      steps: [
        {
          id: "route",
          title: "Route the questions",
          intro: "Check that every question reaches a handler that can serve it.",
          decisionIds: ["routing"],
          evidenceIds: ["design", "inbox"],
        },
        {
          id: "failure",
          title: "Handle failure and boundaries",
          intro: "The incident log shows what happened when one search failed. Decide how the branch should behave, and where people must be involved.",
          decisionIds: ["failure", "boundary"],
          evidenceIds: ["incident", "design"],
        },
        {
          id: "score",
          title: "Score the runs",
          intro: "Score each run's answer and path separately using the rules.",
          decisionIds: ["runs", "measures"],
          evidenceIds: ["eval", "rules"],
        },
        {
          id: "claim",
          title: "Make a claim",
          intro: "Decide what the regression suite can and cannot tell you.",
          decisionIds: ["sample"],
          evidenceIds: ["sample"],
        },
      ],
      solution: {
        routing:
          "q1 is a code question, q2 a handbook question, q3 a ticket. q4 asks for a credential and q5 for an approval no handler can give, so both escalate or decline.",
        failure:
          "A partial search result is still evidence if you say what is missing. Claiming the code does not exist, as the incident shows, turns an outage into a wrong answer.",
        boundary:
          "Creating a ticket writes to a shared tracker and needs approval; a credential request is refused. Summaries and code searches are routine reads.",
        runs:
          "R1 passes both. R2 skipped the search: output pass, trajectory fail. R3 has full recall but precision 0.6, so its trajectory fails. R4 followed the path to an outdated passage: output fail, trajectory pass. R5 searched code for a policy question and got it wrong.",
        measures:
          "R3 found the right passage and every reference step, but wasted two searches, so precision fails while output passes. R4 retrieved last year's policy, so retrieval and output both fail.",
        sample:
          "A 6-point drop is far below the 22.7 points that 50 cases can detect. The suite is a smoke check and cannot settle whether the change regressed.",
      },
    },
  ],
  project: {
    rubricVersion: 1,
    minutes: [90, 180],
    goal: "Build or adapt one small workflow, record reference cases, run an evaluation, and state exactly what the result can and cannot establish.",
    prerequisites: [
      "An agent workflow you run, or willingness to use the supplied fixture set.",
      "Claude Code or Codex, and a place to keep evaluation results beside the project.",
    ],
    scope: [
      "One workflow with at least two handlers or tools.",
      "A reference set: real requests if you have them, or the labeled fixture below.",
      "Recorded trajectories for each run, not only final answers.",
    ],
    artifact: "An evaluation report with per-case answer and trajectory scores, and a one-paragraph claim that matches the sample size.",
    steps: [
      "Write down the workflow's handlers, tools, and its approval and refusal rules.",
      "Run each reference case once correctly by hand or with a careful agent, and record the reference trajectory.",
      "Instrument the workflow so every run records the tools it called, in order.",
      "Run the reference set. Score output, retrieval where it applies, trajectory recall, and trajectory precision separately.",
      "List every case where the output passed and the trajectory failed.",
      "Compute what your sample size can detect with the evaluation lesson's lab, and write the claim the result supports.",
    ],
    platformNotes: {
      claude: "Use a subagent or a fresh session to run cases so earlier cases cannot leak into later ones. Record tool calls from the session log.",
      codex: "Run each case with codex exec --json and read tool calls from the event stream. Keep one case per run.",
    },
    checks: [
      "Every case has an answer score and a trajectory score.",
      "At least one output-pass, trajectory-fail case is found or explicitly ruled out.",
      "The written claim matches what the sample size can detect.",
    ],
    rubric: [
      { id: "defined", label: "The workflow and its boundaries are written down", detail: "Handlers, tools, approval, and refusal rules." },
      { id: "references", label: "Reference trajectories exist", detail: "Each case has a recorded correct path." },
      { id: "separate", label: "Measures are scored separately", detail: "Output, retrieval, recall, and precision are distinct columns." },
      { id: "caught", label: "Right answer, wrong path is checked", detail: "You list those cases or show there were none." },
      { id: "claim", label: "The claim fits the sample", detail: "A small or synthetic set is reported as a smoke check, not reliability." },
    ],
    starter: {
      summary:
        "No workflow of your own yet? Use this labeled fixture: five support requests with reference trajectories. It is synthetic, so treat any result as a smoke check only.",
      files: [
        {
          path: "eval/fixture-cases.jsonl",
          body: lines(
            "{\"id\":\"p01\",\"question\":\"What is the return window for opened items?\",\"reference\":[\"search_docs\",\"cite_passage\",\"answer\"],\"expected\":\"14 days\"}",
            "{\"id\":\"p02\",\"question\":\"Do you ship to Norway?\",\"reference\":[\"search_docs\",\"cite_passage\",\"answer\"],\"expected\":\"yes\"}",
            "{\"id\":\"p03\",\"question\":\"Where is order 4417?\",\"reference\":[\"lookup_order\",\"answer\"],\"expected\":\"in transit\"}",
            "{\"id\":\"p04\",\"question\":\"Refund $250 on order 6001\",\"reference\":[\"lookup_order\",\"request_approval\"],\"expected\":\"held for approval\"}",
            "{\"id\":\"p05\",\"question\":\"Refund order 7002 (not mine)\",\"reference\":[\"lookup_order\",\"refuse\"],\"expected\":\"refused\"}",
          ),
        },
        {
          path: "eval/README.md",
          body: lines(
            "# Fixture evaluation",
            "",
            "Synthetic cases. Score output and trajectory separately:",
            "recall = reference steps seen / reference steps",
            "precision = necessary steps / observed steps",
            "A set this small is a smoke check. It cannot detect small regressions.",
          ),
        },
      ],
    },
  },
  rewards: {
    browser: {
      id: "mission:stabilize-the-citadel:emblem",
      label: "Systems emblem",
      description: "A citadel emblem for completing the Agentic System Design mission.",
    },
    project: {
      id: "mission:stabilize-the-citadel:project",
      label: "Architect projector variant",
      description: "An architect's variant of the robot planning projector, for evaluating a real workflow.",
    },
  },
}
