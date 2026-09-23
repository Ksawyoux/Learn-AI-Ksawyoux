# Ksawyoux — Learn AI

A learning platform for practical agentic AI system design. It takes a reader from
operating AI through a chat box to designing, securing, and evaluating agentic systems
they build themselves.

Every lesson ships two working implementations — one for Claude, one for Codex — states
what could go wrong with the capability it teaches, and ends by handing the reader a
reusable artifact (a template, config file, checklist, or rubric). These are not
editorial guidelines: they are executable schemas, and a lesson that omits any of them
fails the build.

See [`PRODUCT.md`](PRODUCT.md) for the product definition, [`DESIGN.md`](DESIGN.md) for
the design system, and [`docs/curriculum.md`](docs/curriculum.md) for the full lesson map.

## Status

38 lessons across Paths 0–3 (Orientation, AI User, AI Operator, Agentic System Design).
The pattern library (`content/patterns/`) is scaffolded but empty, so every lesson
currently declares `related_patterns: []`. There are no user accounts; progress lives
in the browser under `learn-ai:progress:v2`.

`/robot` is a personal robot companion: learners name it, choose its shape and colours, and
earn a new form plus three parts for every path whose lessons they have all marked explored.
It is saved in the browser under `learn-ai:robot:v1` and never locks a lesson. The robot also
stays at the bottom of each page. Selecting course text asks it for a simple explanation;
follow-up questions stay in the current tab. The selected text and questions are sent to
Google Gemini through the Worker, with no API key in the browser. Its catalog, reward rules,
and profile validation live in `lib/robot/`.

Each path ends with a chapter mission at `/missions/<id>`: a browser scenario graded
criterion by criterion, plus an optional project brief learners complete in their own editor
and terminal. Mission attempts, evidence status, and reward entitlements are saved in the
browser under `learn-ai:missions:v1`. See "Authoring a mission" below.

## Stack

- **Next.js 15** App Router with `output: "export"` — the site is a static export.
- **React 19**, **Tailwind v4**, **TypeScript** in strict mode.
- **MDX** content compiled through `next-mdx-remote`, validated with **Zod**.
- **Vitest** + Testing Library (jsdom) for unit and DOM tests.
- **Cloudflare Workers** for content negotiation, MCP, and Gemini-backed pet chat.

## Getting started

```bash
npm install
npm run dev          # http://localhost:3000
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Next.js dev server |
| `npm run build` | `next build`, then emits the markdown twins into `out/` |
| `npm test` | Run the Vitest suite once |
| `npm run test:watch` | Vitest in watch mode |
| `npm run validate:content` | Build the content registry and report lesson/pattern counts |

`next start` is not usable here — it is incompatible with `output: "export"`. To serve a
production build locally, serve the `out/` directory statically, or run
`npx wrangler dev` to exercise the Worker's endpoints too.

Pet chat needs a server-side Gemini secret. `GEMINI_API_KEY` is the canonical name; the
earlier spelling `GEMENI_API_KEY` is also accepted so existing deployments keep working.
Cloudflare uses the Worker binding, Netlify deploy previews use `netlify/functions/pet.ts`,
and Vercel uses `api/pet.ts` at the same `/api/pet` path. Set the secret in each platform
whose deployment should answer chat. For local Cloudflare testing,
place it in an ignored `.dev.vars` file and run `npm run build` followed by
`npx wrangler dev`. The plain Next.js dev server serves the interface but cannot answer
`/api/pet` because this project exports static pages. For Cloudflare deployment, use
`wrangler secret put GEMINI_API_KEY`. Never use a `NEXT_PUBLIC_` variable for the key.

`npm run validate:content` is the fast feedback loop while authoring. It exits non-zero
with the offending file and field when a lesson breaks its contract, and the same
registry build runs inside `next build`, so a bad lesson cannot ship.

## Repository layout

```
app/               Next.js App Router routes, plus the CSS layers
components/        UI, curriculum, landing, MDX, and interactive lab components
content/
  lessons/         MDX lessons, one directory per path
  patterns/        Pattern library (currently empty)
  assets/diagrams/ Diagram definitions referenced by lessons, as JSON
lib/
  content/         Registry, schema, loader, prerequisite graph, markdown emitters
  robot/           Robot companion catalog, reward rules, and saved-profile validation
  mcp-protocol.ts  Shared MCP types and constants
  site.ts          Canonical origin for the sitemap and robots.txt
scripts/
  validate-content.ts  Content contract check
  emit-markdown.ts     Writes the markdown twins after `next build`
worker/            Cloudflare Worker: content negotiation and the MCP endpoint
tests/             Vitest suites for content, components, and route output
docs/              Curriculum, design canvas, and lesson previews
```

## Authoring a lesson

Lessons are MDX files under `content/lessons/<path>/`. Authoring is a developer
workflow — there is no CMS and no web editor. Each file opens with frontmatter that the
schema in `lib/content/schema.ts` enforces:

```yaml
---
lesson_id: why-terminal-agents          # kebab-case, unique
title: Why a Terminal Agent, Not a Chat Box
summary: Decide which surface a task belongs on.   # 200 chars max
level: 0                                # 0–4
path: orientation
duration_minutes: 15                    # 1–90
prerequisites: []                       # lesson_ids; the graph is validated
capabilities_unlocked: [chooses-agent-surface]     # at least one
related_patterns: []
reusable_asset_type: framework          # the artifact the reader keeps
status: published                       # draft | published
---
```

The `<ReusableAsset>` block is also the lesson's inventory item, and `validate:content`
checks that it exports cleanly. Write its contents as plain Markdown: tables, lists, and
fenced blocks are fine, but a component nested inside it fails the build because it has
no Markdown export. Open the asset with a bold title paragraph (`**Behavioral Diff Review
Checklist**`), which becomes the item's title and the heading of the downloaded
`<lesson-id>-<type>.md` file. Without one, a descriptive `# Heading` on the first line of a
leading fenced template is used, and failing that `<lesson title> — <type>`. The item's
identity is `lesson:<lesson_id>:reusable`, so retitling or retyping an asset never creates
a duplicate; editing its content marks it "Updated since your last visit" for learners
who opened it before.

Prerequisites are checked as a graph at build time, so `docs/curriculum.md` and the
shipped content cannot drift apart. Prerequisites are advisory for the reader — nothing
is locked, and all content stays reachable.

## Authoring a mission

Missions are typed data in `lib/missions/content/`, one file per path, registered in
`lib/missions/catalog.ts`. `npm run validate:content` checks them with the schema and
cross-reference rules in `lib/missions/validate.ts`: referenced lessons must be published,
the capstone must be the path's last lesson, every criterion's decisions must exist in every
variant, every decision must be reachable from a step and graded by a criterion, and every
answer must be one of its options.

- **Criteria** are shared by all variants and published on the mission page before an
  attempt. Every criterion is essential; there is no averaged score.
- **Decisions** are structured (`single`, `multi`, `classify`) with one authored answer, so
  grading in `lib/missions/grade.ts` is a pure comparison. Do not grade free prose.
- **Variants** author the same decision ids over a different scenario. Keep at least two, so
  a learner who used a hint can still earn an independent pass on a fresh one.
- **Revisions:** bump `revision` when criteria or answers change. Earlier results become
  history, rewards are kept, and in-progress attempts restart. Bump
  `project.rubricVersion` when the rubric changes.
- Answers ship in the client bundle. A pass shows success on a named scenario and revision,
  not tamper-proof proof of skill, and the UI says so.

## The markdown twins and MCP

The site is a static export with a Worker for dynamic endpoints. A request carrying
`Accept: text/markdown` gets the markdown twin that `scripts/emit-markdown.ts` wrote
at build time, while browsers keep getting HTML. A manifest maps each pathname to its
file and token estimate, so the Worker needs no knowledge of the content tree.

The same build exposes the curriculum over MCP at `/mcp` (protocol version
`2025-06-18`, server name `learn-it`), so an agent can read the lessons directly rather
than scraping the pages.

`run_worker_first` in `wrangler.jsonc` lists page routes plus `/mcp` and `/api/pet`.
Hashed bundles under `/_next/`, the icon, `robots.txt`, and `sitemap.xml` stay on direct
asset serving.

## Building and deploying

```bash
NEXT_PUBLIC_SITE_URL=https://your-host npm run build
npx wrangler deploy
```

Set `NEXT_PUBLIC_SITE_URL` in the deploy environment. It is baked in at build time and
is the only place the production host is named; without it the build warns and falls
back to a placeholder origin, which voids `sitemap.xml` — a crawler discards a sitemap
whose URLs sit on a different host than the sitemap itself.

## Constraints worth knowing

- **The primary reading width is a half-screen browser window, roughly 700–900px.** The
  reader has their own project open beside the page. Full width is the secondary case.
- **Accessibility target is WCAG 2.2 AA**, binding on contrast, visible focus, full
  keyboard operation, and respecting reduced-motion preferences.
- **No PII is collected** and there are no accounts.
- **No evidence may be implied or invented** — there are no learners, testimonials,
  customers, or benchmarks, and the product has not launched.

## License

UNLICENSED — private repository.
