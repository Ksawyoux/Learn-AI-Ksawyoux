import { renderRobotsTxt } from "@/lib/robots"

/* Required by `output: "export"`; a route handler is otherwise dynamic. */
export const dynamic = "force-static"

/**
 * A route handler rather than the `robots.ts` metadata route, because the
 * metadata type cannot express the `Content-Signal` directive. See lib/robots.ts.
 */
export function GET(): Response {
  return new Response(renderRobotsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  })
}
