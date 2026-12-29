# Personal Portfolio Website: project notes

_Last updated: 29 Dec 2026_

## Project
**Personal Portfolio Website.** Recruiters need one place to see my projects, experience and
certifications. The goal was a single-page portfolio that is easy to update when a project
finishes and deploys itself on every push.

- **Content:** `src/data/portfolioData.ts`: profile, master thesis, projects, skills,
  certifications, education, experience; screenshots under `public/projects/`.
- **Design:** the shared JD design system (`src/styles/jd.css`, copied from `project-notes/design/`):
  navy ink, amber and teal; Plus Jakarta Sans, Source Serif 4, JetBrains Mono; light and dark themes.
- **Stack:** React 19, TypeScript, Vite 6, Tailwind CSS 4, Recharts, Framer Motion;
  an Express server (`server.ts`) with a Gemini proxy for local/AI Studio use;
  GitHub Actions → GitHub Pages.

## Approach
1. **Base app** (8 Oct): project structure and React + Vite app.
2. **Career view** (11 Oct): career visualization (career trajectory chart).
3. **neuefische projects** (31 Oct): added the bootcamp projects, fixed buttons, UI polish and
   security fixes; updated the chatbot; cleaner contact form with a sender confirmation email.
4. **Gallery** (3 Nov): `ProjectGallery` component for full-screen screenshots with navigation.
5. **Repeatable updates:** `ADDING_PROJECTS.md` defines the steps (WebP screenshots, a
   `PROJECTS_DATA` entry, `npm run lint`, `npm run build`, push).
6. **Bootcamp journey** (17 Nov): generated from `project-notes`; voice interviewer and video pitch removed;
   one panel lists every slide deck.
7. **JD design system redesign** (22-23 Nov): replaced the neon emerald/cyan-on-black look with the
   shared JD tokens. Tailwind 4 theme colours map to `--jd-*` tokens (`bg-surface`, `text-muted`,
   `bg-accent`, `text-accent-fg` ...), so components carry no palette colours or hex values and follow
   the theme; the theme follows the OS and the sun/moon toggle sets `<html data-theme>`.
   UX fixes from a desktop/phone audit: the hero is one message (name once, value line, location,
   one primary CTA "Bootcamp projects & slides", Download CV / Get in touch, four headline facts with
   count-up); the VLSI/LSTM/IoT visualisations and thesis facts moved to a new "From silicon to the
   factory floor" section; the role filter moved directly above Projects and Skills; "My bootcamp
   journey" has stage headers, three-column cards with readable titles, metric tiles, equal
   Slides/Source buttons and a tool filter row. Accessibility: skip link to `#main`, one h1 and ordered
   headings, visible focus, 40 px touch targets, no text under 12 px, no horizontal scroll at 390 px.
   Motion kept and recoloured (aurora backdrop, mesh canvas, section reveals, card hover lift, filter
   layout animations); everything calms down under `prefers-reduced-motion`.
8. **Problem -> solution -> result template** (23 Nov): every project card (bootcamp journey and Projects)
   shows a three-step case rail (`src/components/ui/CaseSteps.tsx`) from `src/data/projectCases.ts`:
   one-sentence problem and solution per project id (bootcamp copy from each project's notes, other
   projects only from facts already on their cards); the result is the generated headline or the card's
   impact, left out where nothing was measured. The long description moved behind "More detail".
   Template and motion pass (layout patterns studied on a reference portfolio, no content copied): the
   section links highlight the section in view (scroll-spy, `aria-current`), an aurora reading-progress
   hairline under the header, larger section headings with one spacing rhythm, staggered card and step
   reveals, button press and arrow micro-interactions; all calm under `prefers-reduced-motion`.
   Fixed: on phones the Projects section never appeared (`Reveal` waited for 8% of a section taller
   than 12 screens); it now uses a fixed pixel margin.
9. **Docker on the Mac (22 Dec 2026):** multi-stage `Dockerfile` (pinned `node:22.21.1-alpine`, `npm ci
   --legacy-peer-deps`, `npm run build`, dev dependencies pruned, non-root `node` user) runs the production
   bundle `dist/server.js` (static site + `/api/tech-news` + visitor tracker) on `HOST=0.0.0.0`. Two fixes in
   `server.ts`: the bundled server looked for the site in `dist/dist` (it now resolves the project root from
   `dist/`), and Vite is imported only in development, so the image needs no dev dependencies.
   `compose.yml` binds 127.0.0.1:4180 (`PORTFOLIO_PORT` overrides), reads `.env` if present, keeps the
   visitor counter in the `portfolio-data` volume and passes `VITE_CHAT_API_URL` as a build argument (the
   chatbot URL is baked in at build time). `portainer-stack.mac.yaml` / `.windows.yaml` run
   `localhost:5000/portfolio:latest` with `GEMINI_API_KEY` as a stack variable. GitHub Pages is unchanged.
10. **Pro design layer (27 Dec 2026):** the look of the approved Northstar pilot (`jd-pro.css`) ported to
   `src/styles/pro.css` (JD tokens and the shared `--c-*` palette only). Header reorganised without dropping
   a control: row 1 is the name, a search pill (⌘K), one glass icon cluster (language, theme, "More") and the
   three recruiter actions (Recruiter Brief, Resume, amber Get in touch); GitHub, LinkedIn, sound, the brief,
   CV, console and the dev-only Sync sit in the "More" popover; row 2 holds the key sections with a sliding
   pill plus "All sections", and the Showcase / Classic / Pipeline switcher with an amber sliding ink.
   Hero: drifting aurora glows and a faint grid, gradient CTA with glow and light sweep, pill buttons that
   lift, glass KPI tiles with colour bars that count up (RAG hit@1 now counts to 0.852), a portrait with a
   breathing glow and two slow orbit rings, glass metric chips with pulsing dots. Site-wide: layered glass
   shadows on cards, a cursor spotlight on project and journey cards, a stronger section rise-in, an aurora
   rule under big section titles, journey stats as KPI tiles, the page spotlight now follows the cursor and
   the theme switch opens as a circle from the toggle (View Transitions). All motion stops under
   `prefers-reduced-motion`; nothing was removed.
11. **3D device hero (28 Dec 2026):** the bento grid, edge glow, aurora ribbons and mesh canvas are gone.
   The hero is two clean columns: name, role, short bio, two CTAs, a contact row and a 4-number strip with
   rolling digits on the left; on the right a laptop and a phone drawn in CSS 3D show real screenshots of
   Rail Delay Copilot, Electricity & Fuel and Flood Early Warning. The rig tilts gently towards the mouse,
   the screens change every 6 s (tabs pick one and link to its card) and both stay still under reduced
   motion. Project card screenshots sit in a slim device frame that lifts in 3D on hover. The 3D desk
   scene got calmer studio lighting (ACES tone mapping, neutral key/fill/rim), a soft contact shadow,
   sharper rendering (up to 2x pixel ratio) and quieter floor rings.
12. **Blood section and Blood colours (28 Dec 2026):** a new "Blood" section in the header nav, in
   blood-lang.org's colours (ground #0a0a0a, red #dc1f3a / #ff4057, ink #edece7, Anton display font,
   self-hosted under the OFL): a glossy 3D red liquid in three.js (drei distort material, locally built
   reflections, orbiting drops, click/Enter to splash), the 5 places Blood runs with real sizes and parity
   counts, and copyable sandbox commands. The hero is now a dark band in both themes with red highlight
   marks; the large portrait is back beside the name, tilting in 3D towards the mouse, with a halftone
   globe (Blood's moon style) marking Hamburg behind it. The 3D laptop + phone moved to a "Running now"
   panel at the top of Projects.
13. **Blood terminal, colour backdrop, dark by default (28 Dec 2026):** the laptop + phone mockup is
   removed. The Blood commands play in a terminal tilted in 3D with a red glow: it types each command and
   prints the output Blood 0.0.25 really printed in the sandbox (version, new package, `main.blood`, test,
   run, the fresh-package WebAssembly error and the railplan build); a click replays one, copy buttons stay.
   Glossy CSS drops drift around the portrait and a "Blood" chip under the bio jumps to the section. The
   page backdrop has Blood-red, amber, teal and violet glows in both themes, and the site opens in dark
   mode unless the visitor picked light. All motion stops under reduced motion.
14. **3D desk graphics upgrade (29 Dec 2026):** PBR materials (clear-coated desk top and mug, metal
   legs, aluminium keyboard and monitor shell, satin leather chair) lit by a procedural studio
   environment made of light panels and rendered once (no HDR file); procedural instancing (keycaps,
   a seeded row of 8 books, 16 leaf cards: one draw call each); alpha-tested leaf shadows (alphaTest +
   customDepthMaterial, double-sided shadowSide) and a retuned shadow map (normalBias, 1024 high / 512
   low); a blurred planar floor reflection on the high tier only; and 600 warm dust motes animated
   entirely in the vertex shader (220 on low, none under reduced motion). No red in the scene. A
   quality tier (high: fine pointer and dpr <= 2; low: phones, coarse pointer, save-data, < 4 cores)
   and a frame-time watchdog (slower than ~35 fps for 2 s drops to low) live inside the lazy 3D chunk.
15. **Project facts kept current (29 Dec):** tool tags on the hand-written cards checked against each repo's
   dependencies, Dockerfiles, compose files and CI (#131); the three fine-tuning projects mapped to their hand-written
   cards so each appears once (#133, new test: no two cards share a name); Live Interpreter deck refreshed (#132).
   The Live Interpreter and Jobsearch cards now describe the interview/client-call briefings, read-aloud answers in
   simple German from a local model, and the job portal's "Prepare interview briefing" (CV sent for the role + cover
   letter).
16. **Clean page and terminal hero (29 Dec 2026):** the showcase page puts proof first: hero, marquee,
   role filter + projects, experience, skills, mission control, bootcamp journey, Blood, about, education
   with the master thesis under it, contact. The deep dives (recruiter fast-track, CS playground,
   observability studio, learning map, research visuals, career chart, academic reference, tech news) moved
   to the Classic view; jumps and deep links to them switch views (`src/data/sectionViews.ts`). The hero
   photo card became a live terminal that types `$ status --running` and prints rag-lab, taxi-trip-time and
   rail-delay-copilot with their results from `missionControl.ts`; the octagon portrait is a 56-64 px avatar
   beside the name. One Blood motion set: a muted-red rule draws in under every section title (one heading
   style: mono kicker, display title, rule), cards lift 3px with a muted-red top edge, Mission control stats
   roll in once; all static under reduced motion.
17. **Build and deploy:** a workflow runs `npm ci`, `npm audit --audit-level=high`, a type check
   and the build, then deploys `dist/` to GitHub Pages from `main`.

## Results
| Check | Result |
|---|---|
| Live site | https://jeevan516.github.io/jeevan-Dutta/ (GitHub Pages; repo renamed from Porfolio) |
| Project cards | **28**: 19 hand-written + 9 generated bootcamp projects; all 18 bootcamp projects in "My bootcamp journey" |
| Bootcamp journey | 19 projects in 5 stages, 19 slide decks served from `public/decks/`, all listed in one download panel (click "Slide decks"); built from `project-notes` run-info, updates automatically |
| Links to private repos | **0** (were on some cards before: GitHub returned 404 to visitors); public bootcamp repos get a GitHub link, e.g. github-actions-and-cicd since 22 Nov |
| Security | production CSP meta tag; `server.js` no longer deployed; all new-tab links `rel=noopener` |
| Certifications listed | 21 |
| React components | 25 in `src/components/` (+ `ui/CountUp`, `ui/Reveal`, `ui/SpotlightCard`) |
| Screenshots | 1 project so far (Batch & Stream, 4 WebP images) |
| CI "Build & Deploy" | last 4 runs passed (31 Oct–3 Nov); first 4 failed. The 31 Oct failure was "Get Pages site failed: Not Found" (Pages not yet enabled) |
| Docker (Mac, 22 Dec) | image `localhost:5000/portfolio:latest` 797 MB; site 200 on 127.0.0.1:4180; `npm run lint` and `npm run build` pass; `npm test` 37/38 at the time; fixed in PR #81 (38/38) |
| Automated tests | `npm test` (vitest, `tests/portfolioIntegrity.test.ts`): 38/38 pass on 22 Dec after PR #81 (journey entries, case lines and deck registry for every exported project) |
| Case-study template (23 Nov) | every project card and all 19 journey cards show problem -> solution (-> result); `npm run lint` and `npm run build` pass; Playwright 1440 and 390 px, light and dark: no horizontal scroll; reduced motion: all steps visible |
| 3D desk upgrade (29 Dec) | Avg frame time, uncapped Chromium (Apple M5, Metal), 5 s of animation: desktop 1440x900 high tier 2.9–3.4 ms before -> 4.3–5.0 ms after (dpr 2: 3.9–4.2 -> 4.9–6.3 ms); phone 390x844 low tier 2.4 ms -> 1.8–2.3 ms; desktop forced to low 2.3–3.0 ms; with 12x CPU throttling the watchdog dropped the scene to low. 3D chunk 12.71 -> 19.34 kB gzip (+ shared three.js chunk 238.08 -> 257.60 kB, which now also holds the Environment code BloodLiquid used: BloodLiquid 23.01 -> 3.51 kB). Main bundle 116.34 -> 116.41 kB. 0 console errors, 0 new external requests. 65 tests |
| Card facts (29 Dec) | 7 cards' tool tags matched to their repos (#131); 3 duplicate cards removed (#133); `npm test` 66/66 after #133 |
| Clean page (29 Dec) | 10 showcase sections incl. hero (was 18); 8 moved to the Classic view, none deleted; `npm run lint`, `tsc --noUnusedLocals --noUnusedParameters` and `npm run build` pass; `npm test` 71/71 (new: terminal card prints the three SERVICES results, section-to-view routing); Playwright 1440, 1920 and 390 px: no horizontal scroll |
| Redesign checks (23 Nov) | `npm run lint` and `npm run build` pass; Playwright at 1440x900, 390x844 and 360 px, light and dark: `scrollWidth == innerWidth`; showcase view:, 1 h1, no heading-level jumps, 0 images without alt, 0 visible text under 12 px, 0 buttons/links under 32 px (phone) |

## Future engineering
- Fade the 3D desk's floor disc fully before the canvas edge (a faint seam shows on wide screens).
- Check the 3D desk on a real phone and a low-end laptop (the tiers were measured in Chromium emulation on an M5 only).
- Screenshots for the generated bootcamp cards (the journey shows metrics and slides already).
- Add screenshots for the other neuefische projects (only one has images).
- GitHub Pages serves only static files: confirm which features need the Express server
  (Gemini news, visitor tracker, GitHub sync) and host it or remove those calls.
- Visitor numbers come from a committed file (`data/visitor-stats.json`), not live analytics; switch to a real analytics source.
- Rename the package from `react-example`.
- Lighthouse check for performance and accessibility in CI.
- The Projects section is still one long grid; group it (work, research, personal, bootcamp) and finish moving
  older sections to `.jd-*` components.
- German versions of the problem/solution lines (they are English only, like the card descriptions; under the German UI they carry `lang="en"` so screen readers pronounce them correctly).
- Confirm the WaDaCon result figures shown on three cards (-60% response time, 99.99% availability at 50k+ req/s, wear predicted up to 72 h ahead); no project notes cover them.
- The Classic and Pipeline views were recoloured with the tokens but not redesigned.
- Integrations: a second live news source (e.g. an RSS or Hacker News adapter) behind the helpers in
  `server/news.ts`; real analytics (Plausible or Cloudflare Web Analytics) instead of the visitor file;
  a contact-form backend on the chat Worker; Lighthouse CI.

## Update log
- 8 Oct 2026: repository created; project structure and base app.
- 11 Oct 2026: career visualization added.
- 31 Oct 2026: chatbot update; neuefische bootcamp details and projects; UI and security fixes;
  contact form with confirmation email; cleaner showcase layout. Deploy passes from here on.
- 3 Nov 2026: ProjectGallery for full-screen screenshots.
- 15 Nov 2026: project notes created.
- 16 Nov 2026: presentation deck added: presentation/portfolio-website.pptx (9 slides).
- 17 Nov 2026: removed the voice interviewer (VideoPortfolioSection and avatar components); added "My bootcamp journey" (5 stages, 18 projects, skills chart, filters, animations) generated automatically from project-notes; 9 new bootcamp cards; private-repo links removed; CSP for production builds; server.js kept off GitHub Pages.
- 17 Nov 2026: web-service-deployment deck updated with the real GCP results; leftover video-pitch text and styles removed; "Slide decks" tile opens a list of all 18 decks; slide buttons labelled ".pptx"; hero button "Bootcamp projects & slides".
- 18-22 Nov 2026: model-deployment-project deck updated three times (redesign, 'more time' answers, data-rule count fix; PRs #5-#7); new bootcamp project card and deck for github-actions-and-cicd (19 projects in the journey).
- 22 Nov 2026: github-actions-and-cicd card now links its GitHub repo (repo made public) and serves the updated deck (5517f83).
- 22-23 Nov 2026: redesigned with the JD design system (navy/amber/teal, light + dark), decluttered hero, research visuals section, scannable bootcamp journey, accessibility fixes (skip link, focus, 40 px targets, min 12 px text, no 390 px overflow), recoloured animations that respect reduced motion.
- 23 Nov 2026: problem -> solution -> result on every project card; scroll-spy section nav, reading progress, heading rhythm and staggered reveals; fixed the Projects section staying invisible on phones.
- 23 Nov 2026: review fixes: model-deployment solution names the served HistGradientBoosting model instead of calling it the winner; four cards whose impact is not a measurement no longer show a Result line; case rail marked lang="en" in German mode.
- 23 Nov 2026: project tiles show a plain explanation first; problem -> solution -> result unfolds when the tile (or its "Problem & solution" button) is clicked, with an animated expand, cascading steps, a hover light sweep and a nudging hint (all off under reduced motion). Checked on 53 tiles at 1440 and 390 px.
- 22 Dec 2026: Docker image, compose.yml (127.0.0.1:4180) and Portainer stacks for Mac and Windows; bundled server now
  finds `dist/` and loads Vite only in development. Runs on the Mac so it can be stopped on Windows.
- 22 Dec 2026 (PR #81): Agents-project (Northstar ops assistant) and llm-webservice added to the bootcamp journey (37 projects exported), case lines for both, Letter Explainer's new skills in its case, and the decks of Jobsearch, MCP, Agents-project and llm-webservice registered; `npm test` 38/38.
- 23 Dec 2026: journey refreshed from the hub (llm-webservice now has My documents; Letter Explainer deck with the new-skills slides).
- 23 Dec 2026 (PR #83 merged; this PR): llm-deployment added to the bootcamp journey (38 projects exported) with its case line and deck.
- 23 Dec 2026 (PR #85): llm-deployment deck and outline refreshed after its stack moved to port 8831.
- 23 Dec 2026: llm-deployment deck refreshed after its UI redesign (outline in decks.generated.json); lint, 38 tests and build pass.
- 23 Dec 2026: letter-explainer deck refreshed (search now Brave Search); lint, tests and build pass.
- 23 Dec 2026: Jobsearch and letter-explainer decks refreshed (new job sources; SearXNG/Tavily search).
- 23 Dec 2026: Jobsearch deck refreshed (two CV templates, 113 tests).
- 23 Dec 2026: Jobsearch deck refreshed (127, then 184 tests, separate blocks); llm-deployment card links to the live Render site; es-toolkit updated for GHSA-mc5p-3gj7-h877 so the security audit passes.
- 23 Dec 2026: Jobsearch deck refreshed again (188 tests: no made-up salaries, Prepare labels).
- 23 Dec 2026: Jobsearch deck refreshed (191 tests: CV preview fix).
- 23 Dec 2026: Jobsearch deck refreshed (195 tests: local fonts, answer cleanup).
- 23 Dec 2026: cleanup — security checks, duplicate code, chat-worker Vitest 3 to 5.1.2 (2 critical dev advisories), server helpers moved to `server/news.ts` with tests, `GEMINI_MODEL` env, unused imports removed, `.env.example` synced.
- 24 Dec 2026: journey and decks refreshed after the all-repo cleanup (#101), electricity-hours deck re-exported.
- 24 Dec 2026: chat prompt adds matching project descriptions per question (#104); LLM service observability added to the journey with case line, deck and outline (#105, 43 tests pass).
- 25 Dec 2026: Pegelwache weather history deck (18 slides) and rail healthz deck refreshed with their outlines (#107); nightly sync re-exported the Jobsearch, electricity-hours, github-actions-and-cicd, letter-explainer and live-interpreter decks.
- 25 Dec 2026: Northstar LLM project (llm-appllication-project) added to the journey with case line, deck and outline; four already-bundled decks now linked from their cards (#109, 43 tests pass); the card now shows the Render result (hosted p95 114 ms).
- 25 Dec 2026: bootcamp marked completed (Dec 2026, 40 projects) across hero, about, education, career chart, CV export, recruiter brief, classic view, timeline and footer, English and German.
- 26 Dec 2026: deck links restored for mlops-project, fine-tuning-with-rag-strategy, rag-pipeline-project and letter-explainer (the 25 Dec nightly sync had cleared them); letter-explainer deck back to its version with app screenshots (15 slides) plus its outline.
- 26 Dec 2026: Northstar card shows rate-limit retries and single-flight (7 → 3 provider calls); its deck is now 11 slides (outline regenerated).
- 27 Dec 2026: The UI cleanup of #115 was reverted on the owner's request (too much removed, too plain); a more professional design comes next.
- 27 Dec 2026: pro redesign on branch `ui/pro-redesign` (Northstar pilot look: grouped header, aurora hero, KPI tiles, card spotlight, circular theme reveal); every section, view and control kept; lint, 43 tests and build pass.
- 28 Dec 2026: Screenshot slide added to the deck (hero, cropped above the contact row; phone view).
- 28 Dec 2026: Rail Delay Copilot card updated from the export: planner model on a year of DB history (174.5 M stops, MAE 2.96 min, beats 'on time' by 10.8 %), 200 tests; refreshed deck.
- 28 Dec 2026: railplan card (Blood + Rattle, personal project) with its 9-slide deck, and an 'Exploring' row under Skills (Blood, Rattle; no skill level). Lint, 43 tests and build pass.
- 28 Dec 2026: Animated model-vs-baseline bars (idea from blood-lang.org's benchmark bars, in JD colours) on the Rail Delay Copilot (MAE 2.96 vs 3.32 / 3.38 min, 10.8 % better) and Electricity (37.08 vs 50.19 / 80.35 EUR/MWh, 26.1 % better) cards; reduced motion shows them static. 47 tests.
- 28 Dec 2026: Rail card brought up to date: plan-ahead model on a year of DB history (174.5 M stops, MAE 2.96 vs 3.32 min), 200 tests, Plan ahead screenshot; chatbot and mission-control numbers updated.
- 28 Dec 2026: Bento hero on branch `ui/bento`: intro, portrait, 4 count-up KPI tiles, contact, latest project (railplan) and proof-link tiles in one grid; cards light up along the edge under the cursor (off on touch and reduced motion). Electricity proof link now uses the current −26.1 %. Lint, 47 tests and build pass; checked at 1440 and 390 px, light and dark.
- 28 Dec 2026: railplan card: Blood in the browser (3.3 KB WebAssembly, 8 of 8 trains match the planner), live demo link (live-demos/railplan), screenshot, 10-slide deck and outline; Exploring note updated. Lint, 47 tests and build pass.
- 28 Dec 2026: Rolling digits: CountUp now rolls each digit into place like an odometer (digit-wheel idea from blood-lang.org, JD colours), used by the hero KPI tiles and the bootcamp journey numbers; reduced motion shows the final value. 50 tests (3 new for wheelParts).
- 28 Dec 2026: 3D device hero on branch `ui/3d-mockups`: bento grid, glow, aurora and mesh canvas removed; two-column hero with a CSS-3D laptop + phone of real project screens (pointer tilt, 6 s rotation, tabs); framed card screenshots with a 3D hover lift; desk scene relit (ACES, contact shadow, quieter rings). Lint, 50 tests and build pass; checked at 1440/1200 and 390 px, light and dark.
- 28 Dec 2026: Blood section on branch `ui/blood-section`: 3D red liquid, 5 Blood uses (2.2–4.0 KB, 14,041 parity cases, 27 Blood tests at the time), sandbox commands; dark hero with Blood red marks, portrait back with 3D tilt and a halftone Hamburg globe; device mockups moved to a Projects showcase. Lint, 50 tests and build pass; checked at 1440 and 390 px.
- 28 Dec 2026: Bug sweep of the Blood section branch: Splash button and keyboard stage only when WebGL runs and motion is allowed (under reduced motion a splash froze the drop mid-splash; without WebGL they did nothing); copy buttons announce "copied" to screen readers and a second click restarts the timer (timer cleared on unmount); stat labels read once; the wasm build command says it needs an @export fn listed in package.blood (a fresh package fails otherwise); device showcase pauses while keyboard focus is on its tabs and only announces screens the visitor picks. 8 new tests (7 failed before); lint, 58 tests and build pass.
- 28 Dec 2026: Blood numbers after the bug-sweep merges: railplan module 3,453 bytes (was 3,288; Rail Delay Copilot carries the same file), Blood tests 29 (railplan 7 CLI + 5 web). Lint, 58 tests and build pass.
- 28 Dec 2026: Blood terminal replaying a real sandbox session (9 commands with real output, play and copy per command), floating Blood drops and a Blood chip in the hero, Blood-red/amber/teal/violet page backdrop, dark by default; laptop + phone mockup removed. Lint, 58 tests and build pass; checked at 1440 and 390 px, dark and light.
- 29 Dec 2026: 3D desk graphics upgrade on branch `feat/desk3d-graphics`: PBR materials with a procedural environment, instanced keycaps/books/leaves, alpha-tested leaf shadows, planar floor reflection (high tier), GPU dust motes, quality tiers with a frame-time watchdog; no red in the scene. High-tier frame time ~3 -> ~4.5 ms (uncapped, M5), low tier unchanged; 3D chunk +6.6 kB gzip (+26 kB counting the shared chunk). Lint, 65 tests and build pass.
- 29 Dec 2026: Red toned down for recruiters: hero glow, page backdrop and floating drops now teal/violet/amber (glass drops), hero highlights teal, portrait tag and Hamburg marker amber, Blood chip neutral; Blood red stays only in the Blood section. Lint, 58 tests and build pass; checked at 1440 and 390 px, dark and light.
- 29 Dec 2026: Review before merge: plant leaves reuse the shared instancing helper, chair/mug/leg materials share presets, unused watchdog reset() removed, duplicated portrait-tag shadow removed. Lint, 65 tests and build pass; desk checked in the browser with no console errors.
- 29 Dec 2026: No-WebGL fallback image re-rendered from the upgraded 3D desk (books, plant, teal mug, PBR materials; high tier, still frame at the start angle, 1228×756 JPEG, 99 kB, lazy-loaded); docs copy updated too.
- 29 Dec 2026: tool tags per repo (#131), Live Interpreter deck refreshed (#132), fine-tuning projects shown once (#133). Live Interpreter card: briefings for interviews and German client calls, simple-German read-aloud answers from local Qwen 2.5 7B, 196 + 21 tests; Jobsearch card: "Prepare interview briefing" with the CV sent for the role and the cover letter.
- 29 Dec 2026: Hero pitch text unchanged; the three teal highlight boxes replaced by a muted blood-red brush stroke on two phrases ("system that runs", "secure"), drawn once, static under reduced motion. Cleanup: no unimported files; unused parameters removed (contact form validate, IoT monitor setters, three Express handlers), tsc with noUnusedLocals/noUnusedParameters clean. Lint, 66 tests and build pass.
- 29 Dec 2026: Hero redesign: the large octagon portrait (PortraitTilt) and floating teal drops are replaced by a compact dark profile card (small grayscale portrait, MSc/location, three running systems with their measured results from missionControl.ts, link to all 16 systems). Pitch gets one Blood display line ("AI that ships. Not just demos.", red on one word only); the description keeps one muted ink stroke. Orphaned CSS removed (portrait3d, hero drops, aurora-ring, octagon mask, pro-portrait, two keyframes). Lint, 66 tests and build pass; checked at 1440 and 390 px.
- 2026-12-29: hero card now keeps the octagon portrait (muted turning ring), width capped with clamp(9rem, 12vw, 11.5rem) so it stays calm on wide screens; pitch line unchanged.
- 2026-12-29: cleaner page: proof-first section order, 8 deep-dive sections moved to the Classic view, hero photo card replaced by a live terminal card (three systems from missionControl.ts) with a small octagon avatar beside the name, one section-heading style and one muted Blood motion set (rule draw-in, count-up, card lift). 71 tests, lint and build pass.
