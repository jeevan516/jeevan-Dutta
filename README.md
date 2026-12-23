# Jeevan Dutta: portfolio

My personal portfolio site: projects, skills, CV and the "My bootcamp journey" section with my
neuefische bootcamp projects. Built with React 19, TypeScript, Vite and Tailwind CSS.

**Live:** https://jeevan516.github.io/jeevan-Dutta/

## Run it

```bash
npm ci --legacy-peer-deps   # install
npm run dev                 # dev server (server.ts + Vite) on http://localhost:3000
npm run lint                # type check (tsc --noEmit)
npm test                    # unit and component tests (Vitest)
npm run build               # production build into dist/
npm run preview             # serve the built site locally
```

Configuration is optional and comes from `.env` (see [.env.example](.env.example)): `GEMINI_API_KEY`
and `GEMINI_MODEL` for live tech news, `HOST` / `DEFAULT_APP_PORT` for the Express server, and
`VITE_CHAT_API_URL` for the chat Worker. The chat Worker has its own tests:
`cd chat-worker && npm ci && npm test`.

The server's input cleaning and the curated news fallback live in `server/news.ts` (tested in
`tests/serverNews.test.ts`); a new news provider plugs in next to the Gemini call in `server.ts`.

## Where the content comes from

- `src/data/portfolioData.ts`: hand-written project cards, skills and profile
  (see [ADDING_PROJECTS.md](ADDING_PROJECTS.md)).
- `src/data/journey.generated.json`: **generated, do not edit by hand.** It is written by
  `~/Projects/project-notes/export_portfolio.py` (run by `collect.py`) from each project's
  notes and `run-info/<project>.json` "portfolio" block, together with the decks in
  `public/decks/`. `src/data/journey.ts` merges it into the project cards.

## Chatbot

The chat window finds the relevant portfolio passages in the browser (BM25 + vectors) and sends
them with the question to a small Cloudflare Worker in `chat-worker/`, which asks Groq for the
answer (`openai/gpt-oss-120b`, falling back to `gpt-oss-20b`). The Groq key stays a Worker
secret and never reaches the browser. The Worker only answers this site's origin and allows 20
questions per visitor every 10 minutes (counters in Workers KV). If it is down or the limit is
hit, the chat answers from the local retrieval instead. The site finds the Worker through the
repository variable `VITE_CHAT_API_URL`; setup steps are in [chat-worker/README.md](chat-worker/README.md).

## Deploy

GitHub Actions (`.github/workflows/deploy.yml`) runs the type check, the tests (site and chat Worker) and the build on every pull
request, and deploys `dist/` to GitHub Pages on every push to `main`. `dist/server.js` is
removed before upload, so only the static site is published.
