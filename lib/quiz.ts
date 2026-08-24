export type QuizLevel = 0 | 1 | 2 | 3

export type QuizQuestion = {
  id: string
  level: QuizLevel
  prompt: string
  options: readonly string[]
  correctIndex: number
}

export type QuizAnswers = Record<number, number>

export type QuizResult = {
  level: QuizLevel
  label: string
  score: number
  total: number
  description: string
}

const LEVEL_RESULTS: Record<QuizLevel, Omit<QuizResult, "score" | "total">> = {
  0: {
    level: 0,
    label: "Orientation",
    description: "Start with the fundamentals of working with a terminal agent.",
  },
  1: {
    level: 1,
    label: "AI User",
    description: "Build stronger requests and learn how to verify model output.",
  },
  2: {
    level: 2,
    label: "AI Operator",
    description: "Configure a workspace an agent can use safely and repeatedly.",
  },
  3: {
    level: 3,
    label: "Agentic System Design",
    description: "Compose reliable workflows that route, parallelise, and critique work.",
  },
}

export const QUIZ_QUESTIONS: readonly QuizQuestion[] = [
  {
    id: "choose-surface",
    level: 0,
    prompt: "You need to change validation shared across three files and prove the behavior with tests. Where should you start?",
    options: [
      "Use a chat window and paste the file that appears most relevant",
      "Start a terminal agent in the project so it can inspect dependencies and run the tests",
      "Ask a chat model for a generic validation pattern, then adapt it manually",
      "Start a terminal agent above all your projects so it has the widest possible scope",
    ],
    correctIndex: 1,
  },
  {
    id: "reset-stale-session",
    level: 0,
    prompt: "A long session was built around PostgreSQL, but the project has now chosen SQLite. The agent keeps proposing PostgreSQL changes. What is the best recovery?",
    options: [
      "Repeat the correction more strongly and continue in the same conversation",
      "Add 'always use SQLite' to the permanent instruction file immediately",
      "Clear or restart the session, then provide the current decision and its supporting files",
      "Switch to a stronger model while keeping the same conversation history",
    ],
    correctIndex: 2,
  },
  {
    id: "verify-first-task",
    level: 0,
    prompt: "An agent changes two files, gives a convincing summary, and reports that the tests pass. What should you do before accepting the change?",
    options: [
      "Accept it because the task and diff are both small",
      "Ask the same agent whether it is confident in the implementation",
      "Inspect the diff against the requested behavior and run the focused check yourself",
      "Commit the change first so you can test the final version",
    ],
    correctIndex: 2,
  },
  {
    id: "operational-request",
    level: 1,
    prompt: "The request 'add rate limiting to login' leaves important decisions open. Which revision gives the agent a testable boundary without dictating every line?",
    options: [
      "Add industry-standard rate limiting to login. Follow best practices and keep the code clean.",
      "Use Redis middleware to rate-limit all authentication routes, following the implementation below.",
      "Inspect the login code, choose a sensible rate limit, and explain the choices in your summary.",
      "After five failed POST /login attempts per IP in ten minutes, return 429. Preserve successful-login behavior, add no dependency, follow the existing tests, and run the focused auth test.",
    ],
    correctIndex: 3,
  },
  {
    id: "supply-missing-evidence",
    level: 1,
    prompt: "Your outcome is clear, but the agent repeatedly returns the wrong JSON field names. The repository already contains the authoritative response contract. What should you change?",
    options: [
      "Describe the implementation in more detail so the agent has fewer choices",
      "Point the agent to the response schema and its existing contract test, then require that test to pass",
      "Lower the model temperature so it invents fewer field names",
      "Repeat the original request in a fresh chat without repository context",
    ],
    correctIndex: 1,
  },
  {
    id: "recover-from-conflicting-context",
    level: 1,
    prompt: "A research session contains both an expired policy and its replacement. The answer mixes rules from both documents. What is the strongest recovery?",
    options: [
      "Correct each mistaken sentence while preserving the rest of the conversation",
      "Ask the model to reason for longer before answering again",
      "Restart with only the current authoritative sources and require each claim to map to a source",
      "Store both policies in project memory so future sessions can compare them",
    ],
    correctIndex: 2,
  },
  {
    id: "rules-versus-memory",
    level: 2,
    prompt: "Two things must survive future sessions: every migration needs a rollback section, and a vendor contract caps requests at 100 per minute. Where should each go?",
    options: [
      "Put both in the instruction file because it is always loaded",
      "Put the migration rule in instructions; store the vendor fact in memory with its source and review date",
      "Put the migration rule in memory; add the vendor limit to every task prompt",
      "Keep both only in the current session so they cannot become stale",
    ],
    correctIndex: 1,
  },
  {
    id: "least-privilege-workspace",
    level: 2,
    prompt: "An agent needs to edit one parser module and run its unit tests. It does not need deployment or production access. Which setup fits the task?",
    options: [
      "Give full repository, network, and deployment access, then ask before risky actions",
      "Make the workspace read-only and have the agent paste its proposed patch into chat",
      "Allow all local commands but put 'never deploy' in the system prompt",
      "Allow scoped reads and writes plus the test command; gate network, deployment, and irreversible actions",
    ],
    correctIndex: 3,
  },
  {
    id: "respond-to-exposed-secret",
    level: 2,
    prompt: "A live API token appears in an agent transcript. What is the correct first response?",
    options: [
      "Revoke or rotate the token immediately, then remove its copies and investigate how it entered context",
      "Delete the visible message and continue because the transcript is local",
      "Tell the agent to forget the token and avoid mentioning it again",
      "Add the token's file to .gitignore so it cannot be committed",
    ],
    correctIndex: 0,
  },
  {
    id: "route-with-cheapest-signal",
    level: 3,
    prompt: "A workflow sends Markdown changes to a documentation checker and TypeScript changes to a code reviewer. Mixed or unknown inputs need escalation. What router should you build first?",
    options: [
      "A model classifier that reads every changed file and explains its intent",
      "Deterministic file-type rules with an explicit fallback for mixed or unknown inputs",
      "A parallel fan-out to both handlers, followed by a model that picks the better result",
      "A random split between handlers so neither becomes a bottleneck",
    ],
    correctIndex: 1,
  },
  {
    id: "parallel-work-with-join",
    level: 3,
    prompt: "Four independent documents must be summarized before one final synthesis. One summary may fail. Which design is sound?",
    options: [
      "Summarize sequentially so the later branches can see every earlier transcript",
      "Let all branches write into one shared draft to reduce work at the join",
      "Fan out isolated, read-only summaries and define in advance how the join handles a missing result",
      "Fan out the work and let the synthesis agent decide afterwards whether failures matter",
    ],
    correctIndex: 2,
  },
  {
    id: "diagnose-retrieval-failure",
    level: 3,
    prompt: "A retrieval-backed agent answers incorrectly. Evaluation shows the right paragraph is rarely retrieved, but the model answers correctly whenever that paragraph is supplied manually. What should you investigate first?",
    options: [
      "Chunking, metadata filters, candidate recall, and ranking before changing the answer prompt",
      "A larger generation model, because the current model cannot understand the documents",
      "A longer system prompt instructing the agent to search more carefully",
      "More critique-loop iterations after the incorrect answer is generated",
    ],
    correctIndex: 0,
  },
]

export function scoreQuiz(answers: QuizAnswers): number {
  return QUIZ_QUESTIONS.reduce(
    (score, question, index) =>
      score + (answers[index] === question.correctIndex ? 1 : 0),
    0,
  )
}

export function getQuizResult(answers: QuizAnswers): QuizResult {
  const score = scoreQuiz(answers)
  const correctByLevel = QUIZ_QUESTIONS.reduce<Record<QuizLevel, number>>(
    (counts, question, index) => {
      if (answers[index] === question.correctIndex) counts[question.level] += 1
      return counts
    },
    { 0: 0, 1: 0, 2: 0, 3: 0 },
  )

  const firstIncompleteLevel = ([0, 1, 2, 3] as QuizLevel[]).find(
    (level) => correctByLevel[level] < 2,
  )
  const level = firstIncompleteLevel ?? 3

  return {
    ...LEVEL_RESULTS[level],
    score,
    total: QUIZ_QUESTIONS.length,
  }
}
