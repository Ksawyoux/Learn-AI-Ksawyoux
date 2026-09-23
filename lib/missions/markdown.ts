import type { Mission } from "./types"

const fence = "~~~"

function range([low, high]: [number, number]) {
  return `${low}–${high} minutes`
}

/** The project brief a learner keeps beside their editor. Also the body of the mission's markdown twin. */
export function projectBriefMarkdown(mission: Mission): string {
  const { project } = mission
  return [
    `# ${mission.title}: project brief`,
    "",
    `${mission.region} chapter mission · ${range(project.minutes)} · rubric version ${project.rubricVersion}`,
    "",
    "## Goal",
    project.goal,
    "",
    "## Before you start",
    ...project.prerequisites.map((item) => `- ${item}`),
    "",
    "## Scope",
    ...project.scope.map((item) => `- ${item}`),
    "",
    "## What you will produce",
    project.artifact,
    "",
    "## Steps",
    ...project.steps.map((step, index) => `${index + 1}. ${step}`),
    "",
    "## Tool notes",
    `- Claude Code: ${project.platformNotes.claude}`,
    `- Codex: ${project.platformNotes.codex}`,
    "",
    "## Check it locally",
    ...project.checks.map((check) => `- [ ] ${check}`),
    "",
    "## Rubric",
    ...project.rubric.map((item) => `- [ ] **${item.label}.** ${item.detail}`),
    "",
    "## No project handy?",
    project.starter.summary,
    "",
    ...project.starter.files.flatMap((file) => [`\`${file.path}\``, "", fence, file.body, fence, ""]),
    "## What completion means",
    "The site cannot see your project. Recording completion saves your own confirmation against this rubric, labeled self-reported. It is not a certificate or an independent assessment.",
    "",
  ].join("\n")
}

/** Markdown twin for /missions/<id>: the briefing, the published criteria, and the project brief. */
export function missionToMarkdown(mission: Mission, lessonTitle: (id: string) => string): string {
  return [
    `# ${mission.title}`,
    "",
    `${mission.region} chapter mission · browser ${range(mission.minutes)} · project ${range(mission.project.minutes)}`,
    "",
    mission.summary,
    "",
    "## What the browser mission assesses",
    "Every criterion must pass. Hints and worked solutions are available and make a pass guided.",
    "",
    ...mission.criteria.map((criterion) => `- ${criterion.label}`),
    "",
    "## Prepare with",
    ...mission.preparation.map((id) => `- ${lessonTitle(id)}`),
    "",
    projectBriefMarkdown(mission).replace(/^# .*\n/, "## Project extension\n"),
  ].join("\n")
}

export function missionsIndexMarkdown(missions: Mission[]): string {
  return [
    "# Chapter missions",
    "",
    "Each curriculum path ends with a mission: a browser scenario graded criterion by criterion, and an optional project brief you complete in your own editor and terminal. Nothing is locked behind a mission.",
    "",
    ...missions.map((mission) => `- **${mission.title}** (${mission.region}): ${mission.summary}`),
    "",
  ].join("\n")
}
