import type { ReactNode } from "react"
import { Analytics } from "@vercel/analytics/next"
import { ReadingProgress } from "@/components/layout/ReadingProgress"
import { SiteHeader } from "@/components/layout/SiteHeader"
import { RobotPet } from "@/components/robot/RobotPet"
import "./globals.css"

export const metadata = {
  title: "Learn It",
  description:
    "Practical agentic system design — for both Claude and Codex, from the terminal.",
}

/**
 * Applied before first paint so a stored theme or platform never flashes the
 * wrong state. Inline and blocking on purpose; it is ~300 bytes.
 */
const NO_FLASH = `
(function(){try{
var t=localStorage.getItem("learn-ai:theme:v1");
if(t==="dark"||t==="light")document.documentElement.setAttribute("data-theme",t);
var p=localStorage.getItem("learn-ai:platform:v1");
if(p==="claude"||p==="codex")document.documentElement.setAttribute("data-platform",p);
}catch(e){}})();
`

/**
 * `data-scroll-behavior` pairs with the `scroll-behavior: smooth` in globals.css.
 * Now that navigation is client-side, Next needs the attribute to keep suppressing
 * smooth scrolling during route transitions — without it a future version scrolls
 * to the top of each lesson instead of landing there.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: NO_FLASH }} />
      </head>
      <body>
        {/*
          IMPECCABLE DIRECTION CONTRACT — seed ksawyoux-lesson-01

          THESIS: A lesson page that behaves like a workbench beside your
          terminal, not a document you read. It refuses the docs-site default of
          three permanent columns of chrome at every width.

          OWN-WORLD: Apple HIG bones — 8pt rhythm, system type at 17px, hairline
          borders, deference to content — spending its one colour on a burnt
          warm accent (#b83c08 / #f0a882) where Apple would spend system blue.
          Two state tiers, never mixed: black fills a control you selected, the
          warm tint marks where you are. Icons authored on one 20px grid.

          STORY: The reader sees a capability, picks their tool once, does the
          thing in their own project, and leaves holding a template.

          FIRST VIEWPORT: Hairline progress rule, then a quiet header. Title at
          40px against generous space, summary beneath, level and duration as
          the only metadata. Prose starts immediately at a 68ch measure. No hero.

          FORM: Reading surface with a persistent platform choice; first of the
          ordered structures. Seed ksawyoux-lesson-01.

          FINISH: unreviewed and undocumented is unfinished; this build ends with
          the finish review, the verdict, DESIGN.md, and every shipping raster
          carrying its provenance
        */}
        <ReadingProgress />
        <SiteHeader />
        {children}
        <RobotPet />
        <Analytics />
      </body>
    </html>
  )
}
