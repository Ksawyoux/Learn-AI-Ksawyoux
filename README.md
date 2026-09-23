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
currently declares `related_patterns: []`. There are no user accounts and no backend
service. The curriculum is presented as a four-region adventure map, and lesson visits,
explored milestones, and the learner's last map position live in the browser under
`learn-ai:progress:v2`. Existing `v1` completion records migrate automatically.
Marking a lesson explored adds its reusable asset to the learner's inventory at
`/inventory`, recorded under `learn-ai:inventory:v1` (metadata only; the asset content
comes from the static build).

## Stack

- **Next.js 15** App Router with `output: "export"` — the site is a static export.
- **React 19**, **Tailwind v4**, **TypeScript** in strict mode.
- **MDX** content compiled through `next-mdx-remote`, validated with **Zod**.
- **Vitest** + Testing Library (jsdom) for unit and DOM tests.
- **Cloudflare Workers** for content negotiation in front of the static assets.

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
`npx wrangler dev` to exercise the Worker's content negotiation too.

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

## The markdown twins and MCP

The site is otherwise pure static assets. The Worker exists for one reason: a request
carrying `Accept: text/markdown` gets the markdown twin that `scripts/emit-markdown.ts`
wrote at build time, while browsers keep getting HTML. A manifest generated alongside
the twins maps each pathname to its file and a token estimate, so the Worker needs no
knowledge of the content tree.

The same build exposes the curriculum over MCP at `/mcp` (protocol version
`2025-06-18`, server name `learn-it`), so an agent can read the lessons directly rather
than scraping the pages.

`run_worker_first` in `wrangler.jsonc` lists only the page routes. Hashed bundles under
`/_next/`, the icon, `robots.txt`, and `sitemap.xml` stay on free asset serving instead
of paying for a Worker invocation to answer a header they never carry.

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
