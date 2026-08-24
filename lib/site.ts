/**
 * The canonical origin every absolute URL on this site is built from — the
 * sitemap's `<loc>` values and the `Sitemap:` line in robots.txt.
 *
 * This is the only place the production host is named. Sitemaps are host-scoped:
 * a crawler discards a sitemap whose URLs sit on a different host than the
 * sitemap itself, so a wrong origin here does not degrade the result, it voids
 * the whole file. Set `NEXT_PUBLIC_SITE_URL` in the deploy environment and this
 * default stops mattering.
 */
const DEFAULT_ORIGIN = "https://learn-ai-ksawyoux.workers.dev"

/**
 * Trailing slashes are stripped so `absoluteUrl` can concatenate a leading-slash
 * path without producing a doubled separator. The export writes `learn.html`,
 * not `learn/index.html`, so the canonical form of every route here is
 * slash-free — which is also what `lessonHref` already returns.
 */
function normaliseOrigin(origin: string): string {
  return origin.replace(/\/+$/, "")
}

const configuredOrigin = process.env.NEXT_PUBLIC_SITE_URL

/*
 * The origin is baked in at build time, so a build that forgot the variable
 * ships a sitemap full of URLs for a host that is not this one — and does it
 * silently, because nothing downstream can tell a placeholder from a real
 * domain. Say so once, on the server, where the build log will carry it.
 */
if (!configuredOrigin && typeof window === "undefined") {
  console.warn(
    `[site] NEXT_PUBLIC_SITE_URL is unset — sitemap.xml and robots.txt will ` +
      `use the placeholder ${DEFAULT_ORIGIN}. Do not publish this build.`,
  )
}

export const SITE_ORIGIN = normaliseOrigin(configuredOrigin || DEFAULT_ORIGIN)

export function absoluteUrl(path: string): string {
  return `${SITE_ORIGIN}${path}`
}
