# Portfolio (React + Vite, deployed to GitHub Pages)

**neuefische bootcamp projects are added automatically.** `~/Projects/project-notes/collect.py`
(run whenever project notes change) writes `src/data/journey.generated.json` and the decks in
`public/decks/`. They feed the "My bootcamp journey" section (`src/components/NeuefischeJourney.tsx`)
and the project cards (`src/data/journey.ts` merges them into `PROJECTS_DATA`). Never edit the
generated file by hand: change the project's `run-info/<project>.json` "portfolio" block instead.
This runs by itself: `project-notes/sync_portfolio.py` (Windows task "Portfolio-sync", nightly 21:30)
collects, type-checks and builds, then commits only the generated files to `main` and pushes; a push to
`main` deploys the site. Hand-written changes (cards, roles, copy) still go through a branch and PR.

Hand-written cards (other work, or a bootcamp project that deserves screenshots) still follow
[ADDING_PROJECTS.md](ADDING_PROJECTS.md).

Security: the production build adds a Content-Security-Policy meta tag (vite.config.ts); keep new
external resources out, or add them to the policy deliberately. `dist/server.js` is not deployed.
