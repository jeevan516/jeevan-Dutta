# Portfolio clean-up: page order, terminal hero card, Blood motion

_Date: 2026-12-29. Status: approved by Jeevan._

## Intent

A recruiter who skims the page for 30 seconds should leave with one idea: "this person ships working AI".
Today the showcase page opens with many secondary sections (playgrounds, charts, news) before the
projects, and the octagon portrait in the hero card is too large on wide screens. The page should feel
calm, neat and consistent, with the Blood look (blood-lang.org: Anton display type, mono labels, muted
red) used sparingly.

## Goals

- Proof first: projects, experience and running systems come right after the hero.
- Hero: replace the large photo card with a live "system terminal" card that types out the running
  systems and their real results (from `SERVICES` in `src/data/missionControl.ts`). The portrait
  becomes a small ~64px octagon avatar next to the name (one photo on every screen size).
- One Blood motion set: section headings get a muted-red rule that draws in once; key numbers count
  up once; cards lift gently on hover with a muted-red top edge. Static under reduced motion.
- One section-heading style, one card style, consistent spacing between sections.

## Non-goals

- No content deleted: secondary sections move to the Classic view.
- No heavy restyle of the Blood section internals.
- No new external resources (CSP stays as is); no vibrant red, no blood drips.

## Approaches considered

1. **Cut sections.** Fastest and cleanest, but Jeevan earlier complained when too much was removed.
2. **Reorder + move secondary sections to the Classic view (chosen).** The showcase page gets short
   and focused; nothing is lost because the Classic view still holds every section.
3. **Keep everything and only restyle.** Least risk, but the page stays long and the proof stays
   buried below playgrounds and charts.

## Showcase order

Hero, marquee, role filter + Projects, Experience, Skills, Mission control, Bootcamp journey, Blood,
About + Education (+ Master thesis), footer/contact.

Moved to Classic: career trajectory chart, academic reference, tech news, research visuals,
CS playground, learning map, observability studio, recruiter fast-track.
