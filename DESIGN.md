---
name: Ksawyoux
description: An Apple-HIG reading surface for agentic-system lessons, built to sit beside a terminal.
colors:
  surface: "#ffffff"
  surface-sunken: "#f7f7f8"
  surface-raised: "#ffffff"
  border: "#e4e4e8"
  border-strong: "#d0d0d6"
  text: "#1d1d1f"
  text-muted: "#6e6e73"
  accent: "#b83c08"
  accent-hover: "#933006"
  accent-surface: "#fdf0e9"
  accent-border: "#f3d6c5"
  active: "#1d1d1f"
  active-text: "#ffffff"
  control-fill: "#e8e8eb"
  control-ink: "#636367"
  code-bg: "#1d1d1f"
  code-text: "#f0ede8"
  code-inline-bg: "#fdf0e9"
  selection-bg: "#fbe3d5"
  surface-dark: "#1d1d1f"
  surface-sunken-dark: "#151517"
  surface-raised-dark: "#252528"
  border-dark: "#313135"
  border-strong-dark: "#45454a"
  text-dark: "#f5f5f7"
  text-muted-dark: "#a1a1a6"
  accent-dark: "#f0a882"
  accent-hover-dark: "#f7c1a4"
  accent-surface-dark: "#38211a"
  accent-border-dark: "#55372c"
  active-dark: "#f5f5f7"
  active-text-dark: "#1d1d1f"
  control-fill-dark: "#0f0f12"
  control-ink-dark: "#a1a1a6"
  code-bg-dark: "#101012"
  code-text-dark: "#e8e4de"
  selection-bg-dark: "#5a3524"
typography:
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, sans-serif"
    fontSize: "clamp(32px, 4.4vw, 40px)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.033em"
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, sans-serif"
    fontSize: "25px"
    fontWeight: 650
    lineHeight: 1.28
    letterSpacing: "-0.021em"
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, sans-serif"
    fontSize: "19px"
    fontWeight: 600
    lineHeight: 1.42
    letterSpacing: "-0.015em"
  lede:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, sans-serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "-0.014em"
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.647
    letterSpacing: "-0.011em"
    fontFeature: "tabular-nums"
  callout:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "normal"
  control:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, sans-serif"
    fontSize: "13px"
    fontWeight: 550
    lineHeight: 1.4
    letterSpacing: "normal"
  hero:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, sans-serif"
    fontSize: "clamp(38px, 6.2vw, 68px)"
    fontWeight: 700
    lineHeight: 1.03
    letterSpacing: "-0.038em"
  section:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, sans-serif"
    fontSize: "clamp(26px, 3.4vw, 34px)"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.028em"
  wordmark:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.022em"
  annotation:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "normal"
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.06em"
  code:
    fontFamily: "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, monospace"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0"
rounded:
  sm: "6px"
  md: "10px"
  lg: "14px"
  pill: "99px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "6": "24px"
  "8": "32px"
  "12": "48px"
  "16": "64px"
components:
  tab-selected:
    backgroundColor: "{colors.active}"
    textColor: "{colors.active-text}"
    typography: "{typography.control}"
    rounded: "5px"
    padding: "4px 16px"
  tab-idle:
    backgroundColor: "transparent"
    textColor: "{colors.text-muted}"
    typography: "{typography.control}"
    rounded: "5px"
    padding: "4px 16px"
  nav-link:
    backgroundColor: "transparent"
    textColor: "{colors.text-muted}"
    rounded: "{rounded.sm}"
    padding: "4px 12px"
  nav-link-current:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text}"
    rounded: "7px"
    padding: "0 12px"
  nav-link-hover:
    backgroundColor: "{colors.surface-sunken}"
    textColor: "{colors.text}"
    rounded: "{rounded.sm}"
    padding: "4px 12px"
  rail-item:
    backgroundColor: "transparent"
    textColor: "{colors.text-muted}"
    rounded: "{rounded.sm}"
    padding: "8px 12px"
  rail-item-active:
    backgroundColor: "{colors.accent-surface}"
    textColor: "{colors.accent}"
    rounded: "{rounded.sm}"
    padding: "8px 12px"
  search-trigger:
    backgroundColor: "{colors.surface-sunken}"
    textColor: "{colors.text-muted}"
    rounded: "{rounded.sm}"
    padding: "0 8px 0 12px"
    height: "30px"
  icon-button:
    backgroundColor: "transparent"
    textColor: "{colors.text-muted}"
    rounded: "{rounded.sm}"
    height: "30px"
    width: "30px"
  badge:
    backgroundColor: "{colors.accent-surface}"
    textColor: "{colors.accent}"
    rounded: "{rounded.sm}"
    padding: "3px 8px"
  security-note:
    backgroundColor: "{colors.surface-sunken}"
    textColor: "{colors.text}"
    typography: "{typography.callout}"
    rounded: "{rounded.md}"
    padding: "16px"
  reusable-asset:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text}"
    rounded: "{rounded.lg}"
    padding: "24px"
  step-card:
    backgroundColor: "transparent"
    textColor: "{colors.text-muted}"
    rounded: "{rounded.md}"
    padding: "16px"
  code-block:
    backgroundColor: "{colors.code-bg}"
    textColor: "{colors.code-text}"
    typography: "{typography.code}"
    rounded: "{rounded.md}"
    padding: "16px"
  code-inline:
    backgroundColor: "{colors.code-inline-bg}"
    textColor: "{colors.accent}"
    rounded: "{rounded.sm}"
    padding: "0.12em 0.36em"
---

# Design System: Ksawyoux

## Overview

**Creative North Star: "The Terminal-Side Workbench"**

This is a reading surface built to live in a half-screen window next to a terminal, not
a documentation site built to fill a monitor. Its bones are Apple HIG: an 8pt rhythm, a
system type ramp starting at 17px, hairline borders instead of boxes, and near-total
deference to the content. Where Apple would spend system blue, this world spends a
single burnt warm accent, and it spends it sparingly — an accent that appears on a badge,
a current-page pill, an inline code chip, and a 2px progress rule, and almost nowhere else.

The system runs two state tiers and never mixes them. A control the reader *selected*
fills solid black (or solid near-white in dark theme). A place the reader currently *is*
takes the warm accent tint. That distinction is doing real work on this surface: the
platform tab-switch is a choice, the header nav item and rail item are a location, and
the reader should never have to ask which kind of highlight they are looking at.

Depth is almost entirely absent. Surfaces are separated by 1px hairlines and by one step
of tonal shift (`surface` against `surface-sunken`), not by shadow. Motion is equally
rationed: one easing curve governs everything that moves, and the only expressive
movement on the page belongs to the platform tab-switch. Everything else is a 140–200ms
colour change. The whole system neutralizes under `prefers-reduced-motion`.

**Key Characteristics:**

- 8pt spacing rhythm, 4px through 64px, with no off-grid values in the component layer
- 17px body type — an Apple step away from the 16px web default — on a 68ch measure
- Hairline-and-tonal depth; two shadows exist in the entire build
- One warm accent, all of it token-driven; the component layer introduces no raw colour
- Two state tiers, black for selection and warm tint for location, never interchanged
- Every foreground/background pair verified against WCAG 2.2 AA, ratios recorded in source
- Icons authored in-house on one 20×20 grid at 1.5 stroke, round caps and joins

## Curriculum Adventure Map

The curriculum index treats the four paths as illustrated regions: Basecamp,
Observatory, Workshop, and Systems Citadel. Each region uses a small line illustration,
a winding mission trail, and one adjacent mission briefing. The visual metaphor makes
the journey memorable while the interface keeps every lesson open and preserves the
product's practical tone.

The map follows the same two state tiers as the rest of the product. A solid neutral
fill marks the mission the learner selected; the warm accent marks visited and explored
locations. An equivalent list view exposes the same canonical lesson links. At the
primary 700–900px working width, the mission briefing moves below the map and region
controls form a two-column grid, so the experience never depends on horizontal panning.

Progress stays local to the browser. Opening a lesson records a visit, and the learner
can mark or undo an explored milestone from that lesson. The map restores the selected
view and mission, recommends the last unfinished lesson when no map position exists,
and never locks content behind progress.

## Personal Inventory

`/inventory` is an organized equipment case, not a card grid: one hairline panel of dense
rows, because the job is finding an artifact and using it. Each row carries a 36px icon
well, the asset's title as the one link (its hit area stretched over the row), a 13px
muted meta line (type · source lesson · region), and a right-aligned state column. The
icon well is the only place a row borrows the reusable asset's signature (accent hairline
on warm tint); uncollected and retired rows drop to a sunken, muted well.

Each of the twelve asset types has its own authored glyph on the 20×20 grid at 1.5
stroke (`components/inventory/AssetTypeIcon.tsx`). The type label is always printed
beside it, so the glyph helps recognition and never carries meaning alone.

Filters (search, type, region, sort) sit in a row above the list at the 700–900px
primary width and become a sticky 240px column from 1100px. They are written to the URL,
so Back to inventory, reload, and a shared link restore them. "New" and "Updated since
your last visit" are small accent-tint flags, deliberately unlike a score: collection is
a record that a milestone happened, never an assessment. The item page reuses the lesson
title and meta roles and the reusable asset panel, with the export filename in the
header strip where the lesson shows "Yours to keep".

## Colors

A near-monochrome Apple-grey system carrying exactly one chromatic voice: a burnt orange
that reads as ink-on-paper warmth in light theme and as a soft ember in dark.

### Primary

- **Burnt Warm Accent** (light `#b83c08`, dark `#f0a882`): the system's only hue. It marks
  current location (header nav, module rail item), identity (badge, reusable-asset header),
  inline code, link underlines on hover, the caret, the focus ring, and the reading-progress
  rule. Verified 5.9:1 on white and 9.1:1 on the dark surface.
- **Accent Tint** (light `#fdf0e9`, dark `#38211a`) and **Accent Hairline** (light `#f3d6c5`,
  dark `#55372c`): the accent's surface and border forms. The tint is what a "you are here"
  state is filled with; the hairline is what the reusable-asset block and blockquote rule
  are drawn with. Never used as a text colour.

### Secondary

- **Selection Black** (light `#1d1d1f` on `#ffffff` text, dark `#f5f5f7` on `#1d1d1f` text):
  the second state tier. Fills a control the reader chose — currently only the platform tab
  thumb. It is deliberately not the accent.

### Neutral

- **Ink** (light `#1d1d1f`, dark `#f5f5f7`): body and heading text. 16.9:1 in light theme.
- **Muted Ink** (light `#6e6e73`, dark `#a1a1a6`): summaries, metadata, list markers, idle
  nav and rail items, all micro-labels. 5.1:1 light / 7.2:1 dark — muted, never sub-AA.
- **Paper** (light `#ffffff`, dark `#1d1d1f`) and **Sunken Paper** (light `#f7f7f8`, dark
  `#151517`): the base surface and the one step below it, used for the tracks bar, the
  security note, the search trigger, and every hover fill.
- **Raised Paper** (light `#ffffff`, dark `#252528`): panel interiors that sit above the base.
  In light theme this is intentionally identical to the base — the hairline does the separating.
- **Hairline** (light `#e4e4e8`, dark `#313135`) and **Hairline Strong** (light `#d0d0d6`,
  dark `#45454a`): every rule, divider, and container edge in the system, plus the scrollbar
  thumb and the 2px metadata dot.
- **Control Well** (light `#e8e8eb`, dark `#0f0f12`) and **Control Ink** (light `#636367`,
  dark `#a1a1a6`): the header's recessed surfaces — the segmented-control track and the search
  field — and the text that sits in them. The well is darker than the header's sunken ground in
  both themes, so a raised segment reads as raised. The ink is a step darker than Muted Ink in
  light because Muted Ink lands at 4.15:1 on this fill and misses AA; here it measures 4.89:1
  light and 7.44:1 dark.
- **Terminal Ink** (light `#1d1d1f` / `#f0ede8`, dark `#101012` / `#e8e4de`): code blocks stay
  dark in both themes. A code block reads as a terminal, not as a page element.

### Named Rules

**The Two Tiers Rule.** Black fills a control the user selected; the warm tint marks where
the user is. Never swap them, never blend them.

**The Raised-Segment Exception.** The header nav is a macOS segmented control, and its
current section is carried by a segment sitting proud of a recessed track — base surface
in light, Raised Paper in dark — rather than by either tier. It is the platform idiom for
"one of these is active", and it is deliberately quieter than the accent tint it replaced,
because a two-item nav in a header that defers to content should not be the loudest object
on the page. This treatment belongs to the header nav alone; the module rail and every
other "you are here" state still take the warm tint.

**The One Hue Rule.** The palette has exactly one chromatic colour. New surfaces get more
grey, more hairline, or more space — not a second accent. There is no success green, no
danger red, and no informational blue in this system.

**The Recorded Ratio Rule.** Every token pair meets WCAG 2.2 AA and the measured ratio is
written in a comment beside the token in `app/globals.css`. A new colour token ships with
its ratio in the comment or it does not ship.

**The Tokens-Only Rule.** `app/components.css` contains no raw colour value. Anything a
component needs comes through a custom property, which is what makes the dark theme a
pure token swap with no component-level overrides.

**The Companion Exception.** The learner's robot is an object they own, not interface, so its
six palettes (Ember, Cobalt, Moss, Orchid, Solar, Graphite) are the one place other hues appear.
They live as data in `lib/robot/catalog.ts`, never as tokens, and only inside the robot's own
SVG and the option previews that show it. Every control, label, and state around the robot
still follows the One Hue Rule. The robot keeps its colours in dark theme: outlines are Ink
`#1d1d1f` and the face is a terminal-dark screen, and `tests/robot/catalog.test.ts` holds every
body, shade, and signal pair to the 3:1 graphical-object floor.

## Typography

**Display / Body Font:** the platform system face — `-apple-system, BlinkMacSystemFont,
"SF Pro Text"` with `Inter` as the fallback.
**Mono Font:** `ui-monospace, SFMono-Regular, "SF Mono", Menlo`.

**Character:** deliberately not a personality face. Apple hardware renders the real SF Pro;
everything else gets Inter, which is metric-compatible and holds the same tight negative
tracking. SF Pro cannot be legally web-served, so the stack — not a webfont — is the
mechanism. This is a recorded decision, with the corresponding detector ignore on file in
`.impeccable/config.json`.

### Hierarchy

- **Hero** (700, `clamp(38px, 6.2vw, 68px)`, 1.03, `-0.038em`, balanced wrap): the landing
  headline, and nothing else. It is the one place on the product that argues rather than
  informs, so it gets a range the reading surface never uses. A second Hero on a page means
  the page has two theses.
- **Section** (700, `clamp(26px, 3.4vw, 34px)`, 1.15, `-0.028em`): headings that open a band
  on the landing surface. The reading surface has no equivalent — a lesson's structure is
  carried by Headline and a hairline rule instead.
- **Display** (700, `clamp(32px, 4.4vw, 40px)`, 1.1, `-0.033em`, balanced wrap): the lesson
  title. One per page, no hero, no kicker above it.
- **Headline** (650, 25px, 1.28, `-0.021em`): section `h2` in prose, with a hairline rule
  beneath it and 64px of air above, 16px below.
- **Title** (600, 19px, 1.42, `-0.015em`): sub-section `h3`, unruled.
- **Lede** (400, 19px, 1.5, `-0.014em`, muted, 54ch): the lesson summary directly under the
  title. The one place a larger size is set in the muted colour.
- **Body** (400, 17px, 1.647, `-0.011em`, tabular numerals, 68ch measure): all running prose.
- **Callout** (400, 15px, 1.6): security notes, step-card titles, drawer title, prose tables.
- **Control** (550, 13px): tabs, badges, crumbs, asset labels, search trigger. 550 is a real
  variable-weight step, not a rounding of 600.
- **Wordmark** (600, 16px, `-0.022em`): the site name in the header. The one 16px on the
  surface, and deliberately below Body — the mark identifies, it does not compete.
- **Annotation** (400–550, 12px): secondary text bound to something else rather than standing
  on its own — the rail's lesson number, the level badge, the platform-tab hint, the
  reusable-asset "Yours to keep", and the prev/next "Previous"/"Next" labels. It sits between
  Control (13px) and Label (11px) because it is neither a control's own text nor a container
  name.
- **Label** (600, 11px, `0.06em`, uppercase, muted): container and navigation-group labels —
  rail group headings, "On this page", the security-note kind, prose `th`.
- **Code** (400, 14px block / `0.878em` inline, 1.6, `0` tracking): code blocks and inline chips.

### Named Rules

**The 17px Rule.** Body type is 17px, not 16px. Every derived size in the ramp is measured
against that step, and negative tracking scales with it: tighter as type gets larger,
neutral at 15px and below, positive only on the uppercase label role.

**The Label-Marks-Containers Rule.** The uppercase 11px label role names a container or a
navigation group. It never sits above a heading as a kicker or eyebrow. `lesson-head` goes
breadcrumb → title → summary → metadata, with nothing between the crumb and the title.

**The Measure Rule.** Prose is capped at 68ch and the summary at 54ch, regardless of viewport.
Widening the window adds rails, never line length.

## Layout

A three-slot grid inside a 1440px max-width shell — module rail, lesson column, contents rail —
that reveals itself progressively rather than existing at every width.

- **Below 1000px** (the primary target): single column. The module rail collapses into a drawer
  reached from a fixed trigger at the top-left, and the header reserves 52px of left padding for
  it. The contents rail does not exist here. Lesson padding is 32px top / 16px inline.
- **1000px and up:** the module rail appears as a 244px sticky column with a right hairline;
  lesson inline padding opens to 48px.
- **1280px and up:** the contents rail appears as a 232px sticky column.
- **640px and down:** the search trigger drops its label and shortcut key to an icon, the tracks
  bar wraps, its hint text is dropped, and the prev/next footer stacks to one column.

The **primary reading width is 700–900px** — a half-screen window beside a terminal. The narrow
single column is the design target, not a degraded desktop. Both sticky rails top out at
`--header-height` (56px) and scroll independently to `100vh - 56px`.

Vertical rhythm is a single 8pt scale (4 / 8 / 12 / 16 / 24 / 32 / 48 / 64px). Prose flows on a
24px default gap, with 64px above an `h2` and zero below it, 32px above an `h3` and zero below.

### Named Rules

**The Progressive-Chrome Rule.** Chrome is earned by width. Nothing that is not the prose is
permanently on screen below 1000px, and no rail is ever added at the cost of the 68ch measure.

**The More-Above-Than-Below Rule.** A heading is bound to the content it introduces: the first
element after an `h2` or `h3` has zero top margin, so the large gap always reads as separation
from the previous section rather than a gap before the next paragraph.

## Elevation & Depth

The system is **flat**. Depth comes from 1px hairlines and one step of tonal shift, never from
shadow — panels, cards, notes, the header, and both rails are all drawn with a hairline against
a surface that is at most one tone away.

Exactly two shadows exist in the entire build, and both are functional rather than decorative.

### Shadow Vocabulary

- **Thumb rest** (`box-shadow: 0 1px 2px -1px color-mix(in srgb, #000 40%, transparent)`): the
  platform tab thumb at rest, and the header nav's current segment. A hairline of lift that
  says the element sits above its track. Two sites, one entry — the header segment reuses
  this rather than introducing a fourth shadow.
- **Thumb press** (`box-shadow: 0 4px 12px -4px color-mix(in srgb, #000 55%, transparent)`):
  the same thumb while a tab is `:active`. It deepens through the travel and settles.
- **Drawer edge** (`box-shadow: 2px 0 40px -8px color-mix(in srgb, #000 28%, transparent)`):
  the mobile drawer against its scrim. The only shadow that separates two layers.

The header is **opaque by default**. Translucency (`78%` surface + `saturate(180%) blur(20px)`)
is applied only inside `@supports (backdrop-filter)` *and* only when
`prefers-reduced-transparency` is not requested — because a header that depends on a blur layer
for legibility does not degrade when that layer is missing, it vanishes, taking the wordmark,
nav, and theme toggle with it.

### Named Rules

**The Hairline-Before-Shadow Rule.** Separate surfaces with a 1px border and a tonal step. A
shadow requires a moving, overlaying, or raised element; a static panel never gets one. The
header nav's current segment qualifies as raised: it sits inside a well and the lift is what
says so, which is why it reuses Thumb rest instead of taking a border.

**The Opaque-Fallback Rule.** Any translucent surface is defined opaque first and made
translucent inside a `@supports` + `prefers-reduced-transparency` guard. The blur is an
enhancement, never the thing legibility rests on.

## Shapes

Rounding is a three-step Apple-style scale applied by element scale, not by taste: **6px** for
small controls and chips (nav links, rail items, badges, buttons, inline code, the icon button),
**10px** for medium blocks (code blocks, security notes, step cards), and **14px** for the two
large panels (the platform tracks container and the reusable-asset block).

Below 6px the scale is not free: an element nested inside a 6px control takes an inner radius
derived from its parent minus the inset, which is why the tab thumb sits at 5px inside its 6px
track (2px of padding, so 6 − 2 rounds up to 5 optically) and the `⌘K` chip sits at 4px inside
the 6px search trigger. These are the Radius-By-Scale Rule applied, not exceptions to it.
Scrollbar thumbs are fully pilled (99px).

Borders are always 1px, always a token, never doubled. Panels that carry a header strip
(`tracks`, `asset`) use `overflow: hidden` so the strip's fill is clipped by the parent radius
rather than getting its own corners.

The focus ring is a 2px accent-coloured `outline` at 2px offset, and it deliberately carries **no**
`border-radius` of its own: the outline already follows each element's radius, so setting one
would snap a focused `<pre>` from 10px to 6px and a pill to 6px the moment it took focus.

Icons are authored, never borrowed: one 20×20 viewBox, 1.5 stroke, round caps and joins,
`currentColor` fill, rendered at 16px or 20px. A mixed-library icon set reads as assembled.

### Named Rules

**The Radius-By-Scale Rule.** 6 / 10 / 14px map to small control / medium block / large panel.
A nested element takes one step below its parent, never the same value.

**The One-Hand Icon Rule.** Every icon is drawn on the shared 20px grid at 1.5 stroke. No icon
font, no glyph character standing in for an icon, no third-party set mixed into the set.

## Components

### Buttons and Controls

- **Shape:** small radius (6px), 1px border or none, never filled at rest.
- **Search trigger:** sunken fill, hairline border, muted 13px label plus a `⌘K` key chip on
  the base surface. Hover strengthens the border and darkens the text; the fill does not change.
- **Icon button (theme toggle, drawer trigger):** 30×30 grid-centred, transparent with a
  transparent border so hover can fill sunken without shifting layout.
- **Hover / Focus:** 140ms `ease` on `color` and `background-color` only. Focus is the global
  2px accent outline at 2px offset; nothing moves on hover.

### Navigation

- **Header:** 56px sticky, hairline-ruled, 24px inline padding. Wordmark at 16px/600, then the
  section nav, then actions pushed right with `margin-left: auto`.
- **Nav link and rail item:** muted at rest, sunken fill on hover, accent text on accent tint
  when current. Rail items add a fixed-width muted index number and step to weight 550 when active.
- **Contents rail:** a left hairline runs the full list; each link overlaps it by -1px so hover
  paints its own segment of the rule accent. No fill, no radius.
- **Breadcrumbs:** 13px muted, `/` separators, accent on hover, above the title.
- **Mobile:** the module rail becomes a `min(310px, 84vw)` drawer over a 32%-black scrim,
  sliding in from the left edge.

### Cards and Containers

- **Reusable asset** (signature): 14px radius, accent-hairline border, accent-tint header strip
  carrying the authored asset icon, a 13px/600 label, and a right-aligned "Yours to keep" at 75%
  opacity. Body on raised surface at 24px padding. This is the one component that borders in accent.
  Once collected, "Yours to keep" becomes a full-opacity "In your inventory" link with a check.
- **Security note:** hairline border, sunken fill, 10px radius, 16px padding, a 26px icon cell
  and an uppercase 11px label naming the concern, body at 15px/1.6.
- **Step card (prev/next):** hairline border, 10px radius, muted at rest; hover strengthens the
  border and darkens the title. The "next" card right-aligns and reverses its icon. Two-up above
  640px, stacked below.
- **Code block:** dark in both themes, 10px radius, 16px padding, 14px mono at 1.6 with zero
  tracking, horizontal scroll rather than wrap.
- **Internal padding:** 24px for large panels, 16px for medium blocks, 12px for bar strips.

### Platform Tab-Switch (signature)

The lesson's dual-track control and the surface's only expressive motion.

- **Structure:** a 14px-radius panel; a sunken bar carrying an equal-column tablist on a
  55%-opacity hairline track, plus a 12px muted hint; a panel body at 24px padding.
- **Selected state:** the black thumb (`active`) travels behind the labels; the selected label
  flips to `active-text` over 200ms.
- **Motion:** `transform` and `box-shadow` over 320ms on `cubic-bezier(0.22, 1, 0.36, 1)` — an
  exponential ease-out — with the shadow deepening under press and settling on arrival. The
  panel beneath resolves in over 320ms from `opacity 0`, `translateY(5px)`, and `blur(3px)`.
- **First paint:** `data-ready="false"` suppresses the transition until the stored choice is
  applied, so a restored selection never animates in from the wrong side.

### Chapter Missions

An Operate surface inside the Read product (`app/missions.css`). The briefing reads like a
lesson head; the workspace below it is a tool.

- **Format switch.** Browser mission and Your project are a two-segment control on the
  control well. The chosen format fills with the selection tier, and each segment carries its
  own duration and resume status, so switching never hides where you are.
- **Step pills.** Steps are pills that anyone can jump between. The current step takes the
  location tier (accent tint), an answered step shows a check, and the state is also spoken.
- **Evidence beside decisions.** From 1000px, evidence is a sticky left column and the
  decisions sit on the right. Below that they stack, evidence first. Evidence that is code,
  output, configuration, or a transcript uses Terminal Ink, as every code block does.
- **Decisions** are native controls in hairline cards: radios, checkboxes, and one labeled
  select per item for classification. A chosen card takes the selection tier as a 2px ink
  ring.
- **Results** are a hairline list. A met criterion's mark fills with ink and carries a check;
  a missed one keeps an outlined mark with a cross, and both say Met or Not met in text.
  Missing a criterion shows what went wrong, a hint on request, and a link to the lesson.
  There is no failure overlay and no red.
- **Assistance is always announced first.** Hints and the worked solution sit behind an
  inline confirmation that says a pass will count as guided.
- **The project rubric** sits in a sunken, sticky column beside the brief at wide widths. The
  self-reported label appears next to the confirm button and on the resulting badge.

### Reading Progress

A 2px fixed accent rule at the very top edge, above the header, scaled by `transform: scaleX()`
written straight to the DOM on a rAF-throttled scroll listener. It is `aria-hidden` and
`pointer-events: none` — decoration that reports, never a control.

### Browser Surfaces

Selection, caret, scrollbar thumb, focus ring, link underline colour and offset, and tabular
numerals are all themed from the palette. Scrollbars are 11px with a pilled thumb inset by a
3px transparent border and a transparent track.

### Robot Companion

A layered inline SVG on one 120×120 grid (`components/robot/RobotAvatar.tsx`), rendered at
26px in the header, 56px in option previews, and up to 220px in the workshop portrait.

- **Fixed geometry.** Every chassis draws its head around the same 44×22 face screen at
  (38, 35), so any face fits any chassis. Antennas root at (60, 30).
- **One slot per region.** Orientation parts sit on the chest, AI User parts on the head,
  AI Operator parts at the side, Agentic System Design parts above the right shoulder. The
  three parts in a region share a slot and are mutually exclusive, so any mix of earned
  upgrades composes without collisions. Form details (foot lights, side sensors, shoulder
  plates, orbit ring) use places no slot draws in.
- **Outlines** are 2 units of Ink with round joins, matching the icon set's hand at scale.
- **The workbench mat.** The portrait sits on a 16px hairline dot grid over sunken paper,
  the only texture in the product, used only where the robot is built.
- **Selection** in the workshop's option cards takes the black tier as a 2px ink ring plus a
  check glyph. Earnable-but-unowned items use a dashed hairline, and their requirement is
  written out: state is never carried by colour alone.
- **Header entry** is a 30px icon-button with the robot drawn decoratively inside; an 8px
  accent dot marks unacknowledged rewards and the link's label says so in words.
- **Reading pet** is a fixed bottom-corner robot with no enclosing button surface. Selecting
  text in the main reading surface requests a short explanation after selection settles;
  the latest reply appears in a small speech bubble above the robot. No transcript is shown.
  A follow-up action reveals a compact input in the bubble, with a disclosure that selected
  text and questions go to Google Gemini. The pet does not replace the workshop or imply
  that studying was practiced or demonstrated.

### Named Rules

**The One Authored Moment Rule.** The tab-switch is the only element on the page that animates
expressively. Everything else that moves does so functionally (the drawer's 240ms slide, the
scrim's 180ms fade) or changes colour in 140–200ms. All movement shares one curve,
`cubic-bezier(0.22, 1, 0.36, 1)`. *(The direction contract stated "exactly one motion moment";
the build ships the drawer entrance as well. The build is the record: one curve, one expressive
moment, functional motion allowed on the same curve.)*
The robot companion carries the second authored moment, scoped to the robot itself: a blink,
a cursor, or a slow signal pulse on the face, on the same curve. The learner can switch it
off in the workshop, the header rendering never animates, and reduced motion clamps it.

**The Reduced-Motion Rule.** A global `prefers-reduced-motion` block clamps every animation and
transition to 0.01ms and drops smooth scrolling. Nothing in this system depends on motion to be
understood, so the reduced state loses no information.

**The Browser-Is-Ours Rule.** Selection, caret, scrollbar, and focus ring belong to the design
system, not to the browser default. A new surface inherits them; it never re-styles them locally.

## Do's and Don'ts

### Do:

- **Do** run the 8pt scale (4 / 8 / 12 / 16 / 24 / 32 / 48 / 64px). If a value is not on it, it is
  a mistake, not a nuance.
- **Do** keep body type at 17px/1.647 with `-0.011em` tracking on a 68ch measure.
- **Do** fill with black (`active`) for a control the user selected and with the warm tint
  (`accent-surface`) for where the user currently is.
- **Do** record a measured contrast ratio in a comment beside any new colour token, and meet
  WCAG 2.2 AA.
- **Do** define translucent surfaces opaque first, then enhance inside
  `@supports (backdrop-filter)` and `@media not (prefers-reduced-transparency: reduce)`.
- **Do** draw new icons on the 20×20 grid at 1.5 stroke with round caps and joins.
- **Do** reference colour through a custom property. The component layer introduces no raw
  colour value, which is what keeps the dark theme a pure token swap.
- **Do** use `cubic-bezier(0.22, 1, 0.36, 1)` for anything that moves, at 140–200ms for colour
  and 240–320ms for position.

### Don't:

- **Don't** add a second accent hue. More grey, more hairline, or more space is the answer.
- **Don't** put an uppercase label above a heading. The label role marks containers and
  navigation groups only; the lesson head carries no eyebrow or kicker.
- **Don't** attach a shadow to a static panel. Separate surfaces with a 1px hairline and one
  tonal step; shadow is reserved for the moving thumb and the overlaying drawer.
- **Don't** widen the prose measure past 68ch to fill a wide viewport. Extra width buys rails.
- **Don't** treat the 1000px layout as the design target and the narrow column as a fallback.
  The 700–900px half-screen window is the primary case.
- **Don't** add a second expressive animation. New interactions get a colour transition.
- **Don't** give `:focus-visible` its own `border-radius` — the outline already follows the
  element's own radius, and overriding it snaps focused code blocks and pills to the wrong shape.
- **Don't** mix in a third-party icon set, an icon font, or a glyph character standing in for an icon.
- **Don't** let a code block go light. Code is terminal-dark in both themes.
