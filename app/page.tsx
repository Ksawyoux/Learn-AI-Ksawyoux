import Link from "next/link"
import { TrackDemo } from "@/components/landing/TrackDemo"
import { LevelQuiz } from "@/components/landing/LevelQuiz"
import { ChevronRightIcon } from "@/components/ui/Icon"
import { LogoMark } from "@/components/ui/Logo"
import { getRegistry, lessonHref } from "@/lib/content/registry"
import { LESSON_PATHS, type LessonPath } from "@/lib/content/types"

const PATH_COPY: Record<
  LessonPath,
  { label: string; level: string; blurb: string }
> = {
  orientation: {
    label: "Orientation",
    level: "Start here",
    blurb:
      "Get an agent running against a real project and ship one change you actually reviewed.",
  },
  "ai-user": {
    label: "AI User",
    level: "Level 1",
    blurb:
      "Understand what the model is doing well enough to drive it deliberately instead of hopefully.",
  },
  "ai-operator": {
    label: "AI Operator",
    level: "Level 2",
    blurb:
      "Configure a workspace an agent can work inside repeatedly — and safely enough to leave running.",
  },
  "agentic-system-design": {
    label: "Agentic System Design",
    level: "Level 3",
    blurb:
      "Compose the patterns into systems: chain, route, parallelise, and critique work an agent does on your behalf.",
  },
}

export default function Home() {
  const registry = getRegistry()

  const paths = LESSON_PATHS.map((id) => {
    const ids = registry.pathOrder[id]
    const lessons = ids.map((lessonId) => registry.lessons[lessonId])
    const minutes = lessons.reduce(
      (sum, lesson) => sum + lesson.frontmatter.duration_minutes,
      0,
    )
    return {
      id,
      ...PATH_COPY[id],
      count: ids.length,
      hours: Math.round((minutes / 60) * 10) / 10,
      href: lessons.length > 0 ? lessonHref(lessons[0]) : "/learn",
      first: lessons[0]?.frontmatter.title ?? null,
    }
  }).filter((path) => path.count > 0)

  const totalLessons = paths.reduce((sum, path) => sum + path.count, 0)
  const firstLesson = paths[0]?.href ?? "/learn"
  const pathHrefs = Object.fromEntries(paths.map((path) => [path.id, path.href])) as Record<
    LessonPath,
    string
  >

  return (
    <main className="home">
      <section className="hero">
        <div className="hero-copy">
          <h1 className="hero-title">
            Stop pasting code
            <br />
            into a chat box.
          </h1>

          <p className="hero-lede">
            {totalLessons} lessons that take you from running an agent to designing one
            you would trust unattended. Every lesson works in Claude and in Codex, and
            every lesson ends with something you keep.
          </p>

          <div className="hero-actions">
            <LevelQuiz pathHrefs={pathHrefs} />
            <Link className="button button-quiet" href="/learn">
              See the curriculum
            </Link>
          </div>

          <p className="hero-note">
            No account. No signup. Nothing to install before lesson one.
          </p>
        </div>

        <div className="hero-demo">
          <TrackDemo />
        </div>
      </section>

      <section className="claims" aria-label="What makes this different">
        <article className="claim">
          <h2 className="claim-title">Both tools, every lesson</h2>
          <p className="claim-body">
            Not a concept with vendor footnotes. Each lesson carries a working Claude
            implementation and a working Codex one, and a lesson missing either fails
            the build and cannot ship.
          </p>
        </article>

        <article className="claim">
          <h2 className="claim-title">You leave holding something</h2>
          <p className="claim-body">
            Every lesson ends with an artifact — an instruction file, a config, a
            checklist, a review rubric. You finish the curriculum with a toolkit rather
            than notes about one.
          </p>
        </article>

        <article className="claim">
          <h2 className="claim-title">Security is not module 19</h2>
          <p className="claim-body">
            Every lesson states what could go wrong with the capability it just taught,
            including when the honest answer is that the operation is read-only and safe.
          </p>
        </article>
      </section>

      <section className="paths" aria-labelledby="paths-heading">
        <div className="paths-head">
          <h2 className="section-title" id="paths-heading">
            Four paths, in order
          </h2>
          <p className="section-lede">
            Prerequisites are advisory. Nothing is locked, and you can start wherever you
            are honest about being.
          </p>
        </div>

        <ol className="path-list">
          {paths.map((path) => (
            <li key={path.id}>
              <Link className="path-card" href={path.href}>
                <h3 className="path-title">{path.label}</h3>
                <p className="path-blurb">{path.blurb}</p>
                <span className="path-meta">
                  {path.level}
                  <span className="meta-dot" aria-hidden="true" />
                  {path.count} lessons
                  <span className="meta-dot" aria-hidden="true" />
                  {path.hours}h
                </span>
                {path.first ? (
                  <span className="path-first">
                    Begins with <em>{path.first}</em>
                    <ChevronRightIcon size={14} />
                  </span>
                ) : null}
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="closer">
        <h2 className="closer-title">The first lesson takes fifteen minutes.</h2>
        <p className="closer-body">
          It is a comparison lesson about which of your tasks belong in a terminal and
          which belong in a chat window. You will know by the end whether the rest of
          this is for you.
        </p>
        <Link className="button button-primary" href={firstLesson}>
          Start with lesson one
          <ChevronRightIcon size={16} />
        </Link>
      </section>

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <span className="wordmark">
              <LogoMark size={22} />
              <span className="wordmark-name">Learn It</span>
            </span>
            <p className="footer-blurb">
              Practical agentic system design, for Claude and Codex, from the terminal.
            </p>
          </div>

          <nav className="footer-nav" aria-label="Footer">
            <div className="footer-group">
              <h2 className="footer-group-title">Learn</h2>
              {paths.map((path) => (
                <Link key={path.id} href={path.href}>
                  {path.label}
                </Link>
              ))}
            </div>
            <div className="footer-group">
              <h2 className="footer-group-title">Reference</h2>
              <Link href="/learn">Curriculum</Link>
              <Link href="/patterns">Patterns</Link>
            </div>
          </nav>
        </div>
      </footer>
    </main>
  )
}
