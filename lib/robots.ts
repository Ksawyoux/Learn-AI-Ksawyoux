import { absoluteUrl } from "./site"

/**
 * robots.txt, as data plus a renderer.
 *
 * This used to be a Next metadata route (`app/robots.ts`), which was the right
 * shape until Content Signals arrived: `MetadataRoute.Robots` models only
 * user-agent groups, allow/disallow and sitemap, and has no way to emit an
 * arbitrary `Content-Signal` directive. A route handler emits the text
 * verbatim, and keeping the rules here as data means they stay assertable
 * without parsing the rendered file back.
 */

/**
 * The site's declared preferences for how its content may be used.
 *
 * `search` — indexing the page and linking to it.
 * `ai-input` — reading the page to ground an AI answer at request time.
 * `ai-train` — including the page in a corpus that trains or fine-tunes a model.
 *
 * `ai-input=yes` is the one that has to agree with the rest of the build: the
 * Worker serves a markdown representation to any agent that asks for one, and
 * declaring `no` here would be inviting agents to read the site and then asking
 * them not to use what they read.
 */
export const CONTENT_SIGNAL = "search=yes, ai-input=yes, ai-train=no"

/**
 * The site is a fully public static export — no account, no authenticated area,
 * no generated URLs worth hiding — so the honest rule is "crawl all of it". The
 * two named sections are documentation of the site's shape rather than a
 * behaviour change: `Allow: /` already grants them, and RFC 9309 matches rules
 * by path prefix, so `/learn` covers `/learn` and every lesson beneath it.
 *
 * `/_next/` is deliberately absent from the disallow list. It holds the CSS and
 * JS a crawler needs to render a lesson, and blocking it is the standard way to
 * make a working site look broken to the crawler judging it.
 */
export const ROBOTS_RULES = {
  userAgent: "*",
  allow: ["/", "/learn", "/patterns"],
  /*
   * The export's error page. It resolves as a real URL, so it is worth keeping
   * out of an index where it would surface as a dead-end result.
   */
  disallow: ["/404.html"],
} as const

const PREAMBLE = [
  "# Content Signals — https://contentsignals.org/",
  "#",
  "# search:   indexing this page and linking to it from results.",
  "# ai-input: reading this page to ground an AI answer at request time.",
  "# ai-train: including this page in a corpus used to train or fine-tune a model.",
  "#",
  "# yes records that the operator permits that use; no records that it does not.",
  "# These are a statement of the site owner's preferences. They are not a licence",
  "# and they waive nothing that applies by law.",
]

export function renderRobotsTxt(): string {
  const lines = [
    ...PREAMBLE,
    "",
    `User-agent: ${ROBOTS_RULES.userAgent}`,
    `Content-Signal: ${CONTENT_SIGNAL}`,
    ...ROBOTS_RULES.allow.map((path) => `Allow: ${path}`),
    ...ROBOTS_RULES.disallow.map((path) => `Disallow: ${path}`),
    "",
    /*
     * RFC 9309 requires an absolute URL here, and it must be on this same host
     * or the crawler discards the sitemap it points at.
     */
    `Sitemap: ${absoluteUrl("/sitemap.xml")}`,
    "",
  ]

  return lines.join("\n")
}
