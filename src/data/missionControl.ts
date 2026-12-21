// Mission Control: Jeevan's flagship systems shown as monitored services.
// Plain typed data so the nightly sync (project-notes/sync_portfolio.py) or a small script can
// refresh `lastUpdated`, statuses and numbers later. Every number here comes from the project
// itself (README, PROJECT-NOTES, test runs or C:\Projects\pptx\README.md); leave a field empty
// rather than guessing.

export type ServiceStatus = 'live' | 'demo' | 'local' | 'in-progress';

export interface CaseFile {
  problem: string;
  data: string;
  approach: string;
  engineering: string;
  deployment: string;
  impact: string;
}

export interface Service {
  id: string;
  name: string;
  /** One line: what the system does. */
  role: string;
  status: ServiceStatus;
  /** Short status note shown next to the chip, e.g. "Trading 212 demo account". */
  statusNote?: string;
  /** Tests as stated by the project; omitted when the project has none worth quoting. */
  tests?: string;
  /** Last commit date of the repo (YYYY-MM-DD). */
  updated: string;
  /** Headline result. */
  result: string;
  repoUrl?: string;
  /** Public demo, only when one really exists. */
  demoUrl?: string;
  caseFile?: CaseFile;
}

export const MISSION_CONTROL_UPDATED = '2026-12-17';

export const SERVICES: Service[] = [
  {
    id: 'rag-lab',
    name: 'rag-lab',
    role: 'RAG system measured end to end',
    status: 'local',
    statusNote: 'Docker Compose · 127.0.0.1',
    updated: '2026-12-03',
    result: 'hit@1 0.648 → 0.741 → 0.852',
    caseFile: {
      problem: 'RAG advice is mostly copied settings from blog posts. I wanted to know which parts of a RAG stack actually move answer quality, and what each costs.',
      data: 'A 54-section handbook about RAG (10 documents) and 54 hand-written, paraphrased golden questions, each labelled with the section that answers it. Plus any PDF / .txt / .md a user uploads.',
      approach: 'Structure-aware chunking, MiniLM embeddings, Qdrant and pgvector behind one interface, BM25 hybrid search with reciprocal rank fusion, a cross-encoder reranker and a calibrated "not found" gate. Every step is scored with hit@k and MRR@5.',
      engineering: 'FastAPI + playground UI, an agent and an MCP server. A token playground shows how MiniLM splits text (with IDs and the 256-token limit); every answer shows question, passage, input and output tokens and the exact prompt. Each LLM call is logged with tokens and estimated spend. Providers: Claude, Gemini, Groq, Mistral or a local model, optionally through a LiteLLM proxy pinned by digest.',
      deployment: 'One Docker Compose stack (API, MCP, Qdrant, Postgres + pgvector), all ports on 127.0.0.1; also a Portainer stack. The LiteLLM proxy is an opt-in compose profile with Prometheus metrics.',
      impact: 'Reranking lifted hit@1 from 0.648 to 0.852; Qdrant and pgvector tie on quality; fine-tuning on 322 synthetic pairs made retrieval slightly worse, and the harness proved it. Token use and spend are now visible per answer.',
    },
  },
  {
    id: 'bae',
    name: 'bae (training-agents)',
    role: 'Secure multi-agent assistant and trader',
    status: 'demo',
    statusNote: 'Trading 212 demo account',
    tests: '1,404 test functions',
    updated: '2026-12-15',
    result: '8 services · 7-step CI',
    caseFile: {
      problem: 'A personal assistant that reads mail, calendar, jobs, news and a broker account is only useful if it can be trusted: least privilege, an audit trail, and no AI ever placing money orders.',
      data: 'My own mail drafts, calendar, job portal, news feeds, a filtered read-only mirror of my projects, and Trading 212 market and account data (demo account).',
      approach: 'Specialist agents with only the permissions they need. LLMs (Groq, Gemini, OpenRouter, local fallback) can read and summarise but never trade: a deterministic engine with a risk manager places orders. Strategy rules are backtested with sale-day booking before they run.',
      engineering: 'FastAPI, PostgreSQL, a supervisor running every agent in parallel, audit logs, Prometheus + Alertmanager + Grafana. CI: gitleaks, ruff, pytest, pip-audit. Backtest 2018-2026 on 10 DAX shares (sale-day booking, costs in): Elder +36.23, Faber +70.06, RSI(2) alone -20.44, Faber + RSI(2) together +76.28 with the smallest drop (8.12); buy-and-hold +114.30. Exits re-tested 2016-2026 after 15 demo trades lost money (1 win): the old -2 % stop with a 36 h holding limit made -21.18, a -10 % stop with no take-profit and no holding limit +38.20 with the drop halved to 11.21. Prices come from Yahoo first, Alpha Vantage as a capped fallback. Claude gets ten vetted read-only trading-analysis skills (odds replay, sizing, exit planning); the order-placing broker skill is left out by rule.',
      deployment: 'Eight hardened containers (read-only, capabilities dropped, internal networks) as one Docker / Portainer stack on my PC; the trader runs on the demo account only.',
      impact: 'Least-privilege agents with a full audit trail; the assistant keeps answering offline through a local model; running several rules at once (Faber + RSI(2)) cut the worst drop from 12.33 to 8.12, and a daily IPO calendar flags new listings for an O’Neil-style breakout rule. Honest result: simple holding still earned more.',
    },
  },
  {
    id: 'warden',
    name: 'warden',
    role: 'Agent hub and project caretaker',
    status: 'local',
    statusNote: 'Docker · 127.0.0.1:8800',
    tests: '95 tests',
    updated: '2026-12-03',
    result: '31 MCP tools · hourly checks',
    caseFile: {
      problem: 'Coding agents need vetted skills and someone has to keep 26+ repositories tested. Doing that by hand does not scale, and untrusted agent skills are a security risk.',
      data: 'Every project in my Projects folder (tests, todos, git state) and community agent skills submitted for use.',
      approach: 'An MCP server hands agents vetted skills and todos; each new skill passes a regex scan and an LLM judge before it is trusted. An hourly agent runs every project\'s tests and turns failures into todos and auto-fix branches; a control room binds approvals to an exact requirement revision.',
      engineering: 'One Python file. LLM chain Groq → Mistral → local model; every call goes to a token ledger with tokens and estimated spend, shown in the console and via an MCP tool. Background test runs at low CPU priority and a tiny bash health probe keep the container healthy even when the machine is saturated.',
      deployment: 'A Docker image in a local registry, run as a Portainer stack on 127.0.0.1:8800, with an Ansible console for playbooks and ad-hoc commands across all projects.',
      impact: '26 repos checked every hour (23 test suites pass); community skills are screened before use; container health no longer flaps under load.',
    },
  },
  {
    id: 'taxi-demo',
    name: 'taxi-trip-time',
    role: 'NYC taxi trip-duration model, served',
    status: 'live',
    statusNote: 'Hugging Face Space',
    tests: '25 tests',
    updated: '2026-12-01',
    result: 'RMSE 3.70 min (Feb 3.88)',
    repoUrl: 'https://github.com/jeevan516/model-deployment-project',
    demoUrl: 'https://huggingface.co/spaces/Jevannn5161/taxi-trip-time',
    caseFile: {
      problem: 'Predict how long a yellow-taxi trip will take, and ship it so anyone can try it, not just a notebook.',
      data: 'NYC TLC yellow-taxi trips, January for training and February for a time-split check, with data-quality checks before training.',
      approach: 'Six models compared and tracked in MLflow, tuned with Optuna; HistGradientBoosting served. Prediction ranges with 80% coverage instead of a single number.',
      engineering: 'FastAPI in Docker, MLflow model registry, 25 tests.',
      deployment: 'A public demo on Hugging Face Spaces, plus the API image for local Docker.',
      impact: 'Served model RMSE 3.70 minutes (3.88 on the unseen February data) vs 4.10 for a random forest, and a link anyone can open.',
    },
  },
  {
    id: 'mlops',
    name: 'mlops-project',
    role: 'Green-taxi MLOps workflow, monitored',
    status: 'local',
    statusNote: 'Image on GHCR · CI/CD green',
    tests: '26 tests · 98% coverage',
    updated: '2026-12-03',
    result: 'LightGBM RMSE 4.54 min vs 8.76 baseline',
    repoUrl: 'https://github.com/jeevan516/mlops-project',
  },
  {
    id: 'jobsearch',
    name: 'Jobsearch',
    role: 'Honest job matching, apply only after my OK',
    status: 'local',
    statusNote: 'Private · owner login · port 3001',
    tests: '78 tests',
    updated: '2026-12-21',
    result: '13 CVs per job · 0 sent automatically',
    caseFile: {
      problem: 'Job hunting across many boards wastes hours, every application needs a fitting CV, and an earlier auto-apply marked 1,040 jobs as submitted without any confirmed delivery.',
      data: 'Job ads from boards, Apify actors and saved Enhancv jobs, plus my 13 real CVs synced read-only from Enhancv.',
      approach: 'Score every job against every CV (skills 60, role words 20, level 10, language 10; generic words ignored, thin evidence capped, fluent-German ads flagged), pick the best CV, and let a four-skill review agent write fit, gaps, cover letter and form answers from CV facts only.',
      engineering: 'Express 5 + React 19 in TypeScript. A guard removes generated sentences that name skills, numbers, employers or language levels my CVs do not contain; the ad is treated as untrusted text. Scoring 400 jobs × 13 CVs takes under 1.5 s (was a 31 s freeze). A sidebar CV template fits one or two A4 pages and the page badge matches the printed PDF.',
      deployment: 'Runs on my machine on port 3001 with an owner login; probed by my central Prometheus, 08:00 Telegram reminder.',
      impact: 'Auto-apply removed: I approve each job and send a prepared Gmail draft myself; honest scores replaced the fixed 98 % values.',
    },
  },
  {
    id: 'prompt-e',
    name: 'prompt-e',
    role: 'Prompt engineering, measured',
    status: 'local',
    statusNote: 'Notebooks · Groq',
    updated: '2026-12-03',
    result: '12/12 with defined labels',
  },
  {
    id: 'langchain-examples',
    name: 'langchain-examples',
    role: 'LangChain from first principles',
    status: 'local',
    statusNote: 'Public on GitHub · CI green',
    tests: '8 tests',
    updated: '2026-12-03',
    result: '5 runnable examples',
    repoUrl: 'https://github.com/jeevan516/langchain-examples',
  },
  {
    id: 'rail-delay-copilot',
    name: 'rail-delay-copilot',
    role: 'Personal project: will I make my connection?',
    status: 'demo',
    statusNote: 'Snapshot demo online · collecting live on the local stack',
    tests: '181 tests',
    updated: '2026-12-16',
    demoUrl: 'https://jeevan516.github.io/live-demos/rail/',
    result: '22,398 trains live across Germany, 93% on time in one snapshot',
    caseFile: {
      problem: 'Trains in Germany are often late, and passengers miss connections without knowing their chances or their refund rights. This personal project predicts delays and connection chances across Germany, starting with my own line, Stade to Hamburg.',
      data: 'Seven sources on their own schedules: gtfs.de GTFS-Realtime for all German trains and the national GTFS timetable (2.7 GB of stop times, streamed), the DB Timetables API (platforms, cancellations, delay causes), DWD weather, 5-minute rain radar and official warnings via Bright Sky, and public and school holidays for Lower Saxony and Hamburg.',
      approach: 'A collector runs around the clock, because history only exists from the day you start; every change is logged with the time it was seen, so a model never looks into the future. A web UI shows the data: a map of the watched stations coloured by delay with the DWD rain radar animated on top, a DB-style departure board with delay causes in plain English, and a 24-hour delay chart. A second view shows all of Germany: 1,160 rail routes by kind and 8,472 stations coloured by their delays right now; any station can be added to the watchlist in one click. A third view answers "can I catch my train?": the train comes from the DB ticket PDF, the departure board or typed in, the position from the browser, and walking, cycling and bus times to the station are set against the train’s live delay for a leave-by time with a countdown. Next: dbt and Prefect, LightGBM against a "delay shown now" baseline, and a copilot that explains passenger rights.',
      engineering: 'Python, FastAPI and PostgreSQL; React, TypeScript and Leaflet built into the same container; while the national timetable is streamed, the whole rail network is packed into compact tables (146,684 trips as one row each), so every realtime snapshot places about 38,000 train stops on the map; canvas rendering keeps 8,472 stations smooth (35-55 ms per redraw). Chart colours checked for colour-blind readers in light and dark mode, strict Content-Security-Policy. Prometheus metrics, two alerts and a Grafana dashboard; catch-my-train routing via OSRM and Transitous runs server-side with caches and rate limits, tickets are parsed in memory and never stored. CI runs 139 tests on SQLite and PostgreSQL, the UI build, gitleaks, pip-audit, npm audit and an image smoke test.',
      deployment: 'Docker image in a local registry, run as a Portainer stack on 127.0.0.1:8820 (UI at /, API docs at /docs); non-root, read-only container.',
      impact: 'One snapshot on 5 December 2026 covered 22,398 trains at 5,927 stations, 93% within 5 minutes; at the watched stations 90% of 309 departures were on time, and DB delay causes such as "staff shortage at short notice" show next to each train.',
    },
  },
  {
    id: 'electricity-hours',
    name: 'Electricity and fuel',
    role: "Personal project: tomorrow's power price before the auction, fuel & EV/PV tools",
    status: 'demo',
    statusNote: 'Snapshot demo online · forecasting daily on the local stack',
    tests: '136 tests',
    updated: '2026-12-15',
    demoUrl: 'https://jeevan516.github.io/live-demos/electricity/',
    result: "27 % lower error than 'same as today'; right cheapest 3 h on 73 % of days",
    caseFile: {
      problem: 'The day-ahead electricity price changes every 15 minutes and is only published at about 13:00 for the next day. With a dynamic tariff, a heat pump or an electric car, moving a few hours of use saves money and uses more wind and solar power, but nobody checks a price table before switching on the dishwasher, and nobody knows tomorrow before 13:00.',
      data: 'Energy-Charts (Fraunhofer ISE) day-ahead prices for 10 bidding zones, the German renewable-share forecast, traffic light and measured share; SMARD (Bundesnetzagentur) as a second price source; Open-Meteo weather forecasts at 6 points where German wind and solar power is made, including its archive of the forecasts made the day before; DWD weather via Bright Sky. All open data, no key.',
      approach: "LightGBM quantile models (p10/p50/p90) forecast tomorrow's 96 quarter-hour prices at 10:00, before the auction. At that time the grid operators' wind and solar forecasts are not published, so the model learns from archived day-before weather forecasts instead: no look-ahead. A conformal step widens the 80 % band from 44 % to 78 % real coverage. A 16-week rolling-origin backtest compares it with 'same as today' and 'same as last week'. An assistant (Groq, then Mistral, then a local model) answers questions like “when should I charge my car?” only through tool calls into the app, so every number is real.",
      engineering: 'Python, FastAPI, PostgreSQL, LightGBM and MLflow; the collector retrains daily, issues the forecast, scores it after the auction and checks drift (PSI against the same month last year, live vs backtest error). React, TypeScript and d3 UI: a 24-hour price clock, a 48-hour price river with the forecast band, an appliance planner, a 10-zone Europe map, place search with local sun, forecast vs reality, accuracy and drift, and a chat. Prometheus alerts for missing forecasts, a stale model and error or input drift; CI runs 107 tests (93% coverage) on SQLite and PostgreSQL, builds and audits the UI and smoke-tests the image.',
      deployment: 'One Docker image (UI, API, collector and model) with PostgreSQL, run as a Docker Compose or Portainer stack on 127.0.0.1:8821; non-root, read-only container with a strict Content Security Policy.',
      impact: "Backtest over 112 days: mean absolute error 35.2 EUR/MWh vs 48.4 for 'same as today' and 68.4 for 'same as last week' (27 % lower). The model's cheapest 3 hours overlap the real ones on 73 % of days, saving EUR 4.06 per 30 kWh car charge against plugging in at 18:00 and only EUR 0.13 short of perfect knowledge.",
    },
  },
  {
    id: 'live-interpreter',
    name: 'live-interpreter',
    role: 'Personal project: real-time DE <-> EN voice & subtitle bridge for Teams Desktop & Chrome',
    status: 'demo',
    statusNote: 'Live interactive demo on GitHub Pages · Public repo · CI green',
    tests: '14 tests (13 pytest · 1 Vitest)',
    updated: '2026-12-10',
    result: 'Bidirectional DE/EN PCM streaming, Denglisch glossary, Sie/Du toggle & half-duplex echo gate',
    repoUrl: 'https://github.com/jeevan516/live-interpreter',
    demoUrl: 'https://jeevan516.github.io/live-interpreter/',
    caseFile: {
      problem: 'Non-native engineers in German enterprise client calls often get left out of fast conversations mixing formal German with IT Denglisch, especially across both MS Teams Desktop and browser Google Meet / Teams Web calls.',
      data: 'Live 16 kHz PCM16 audio streamed from Chrome tabCapture (MV3 offscreen downsampler) and optional Teams Desktop sounddevice loopback, 21 curated corporate/Denglisch terms (Abnahme, Fachbereich, Lastenheft, Sprint, Ticket), and six pre-cached German backchannels in both Sie and Du registers.',
      approach: 'EnergyVadChunker splits speech at natural silence pauses into an AsrRouter (local faster-whisper, optional EU Whisper, or VAD fallback) and TtsRouter (Piper local neural WAV or confirmation cue + browser voices), backed by Denglisch LangID with hysteresis, Sie/Du register control, and a HalfDuplexGate (PTT suppression + 450 ms outbound cooldown before ASR).',
      engineering: 'FastAPI WebSocket server (/ws/interpret supporting audio_chunk & vad_state frames) + POST /api/interpret/audio bound to 127.0.0.1:8765 with strict CORS, Prometheus /metrics, GET /api/analytics (ASR/MT/TTS stage timings), and VB-Cable / DesktopAudioBridge start/stop lifecycle (/api/bridge/*). Paired with Chrome MV3 Side Panel extension (WebRTC getUserMedia mic shim) and a React/TypeScript landing page + 4-tab operations dashboard.',
      deployment: 'Runs cleanly on 127.0.0.1:8765 serving both API/WebSocket and built React UI, plus unpacked Chrome extension; CI validates ruff, pytest, pip-audit, tsc, Vitest, npm audit, and vite build.',
      impact: 'Delivers zero-cloud local privacy mode by default (with strict DSGVO gate keeping cloud ASR/LLM off in local-only mode), preventing self-echo loops while bridging corporate terminology across Teams Desktop and Chrome.',
    },
  },
  {
    id: 'flood-early-warning',
    name: 'Pegelwache Stade',
    role: 'Personal project: live water levels on the Elbe estuary, tide analytics and an animated flood scene',
    status: 'demo',
    statusNote: 'Live demo in the browser (PEGELONLINE) · collector local',
    tests: '27 pytest · 19 Vitest',
    updated: '2026-12-16',
    demoUrl: 'https://jeevan516.github.io/live-demos/flood/',
    result: '13 gauges at 1-minute resolution; high tide reaches Stade about 150 minutes after Cuxhaven',
  },
  {
    id: 'northstar-rag',
    name: 'Northstar RAG',
    role: 'Support assistant that cites its sources or says it does not know',
    status: 'demo',
    statusNote: 'Recorded-runs demo online · Docker 127.0.0.1:8823',
    tests: '136 tests',
    updated: '2026-12-16',
    demoUrl: 'https://jeevan516.github.io/live-demos/northstar/',
    result: 'Decision accuracy 0.938 on 16 final questions, 0 false answers',
    repoUrl: 'https://github.com/jeevan516/rag-pipeline-project',
  },
  {
    id: 'strategy-lab',
    name: 'Strategy Lab',
    role: 'Learn when to use RAG, fine-tuning or both: lessons, playground and decision matrix',
    status: 'demo',
    statusNote: 'Lessons demo online · Docker 127.0.0.1:8826',
    tests: '68 tests',
    updated: '2026-12-16',
    demoUrl: 'https://jeevan516.github.io/live-demos/strategy-lab/',
    result: 'Expected source cited: RAG 4/6, hybrid 4/6, few-shot 0/6',
  },
  {
    id: 'twin-desk',
    name: 'Twin Desk',
    role: 'Baseline RAG against a RAG + LoRA hybrid on the same evidence, with a frozen answerability gate',
    status: 'demo',
    statusNote: 'Recorded-answers demo online · Docker 127.0.0.1:8828',
    tests: '81 tests',
    updated: '2026-12-17',
    demoUrl: 'https://jeevan516.github.io/live-demos/hybrid-desk/',
    result: 'Served answers 0 → 4 of 14, faithfulness 0.143 → 0.357; verdict REVISE (gain is mostly citation format)',
  },
  {
    id: 'briefklar',
    name: 'Briefklar',
    role: 'Explains a German authority letter on your own computer: local OCR, deadlines, cited answers',
    status: 'local',
    statusNote: 'Local only by design · letters never leave the machine',
    updated: '2026-12-16',
    result: 'Letter type macro-F1 0.845; 8/8 private letters refused, 6/6 phishing flagged',
  },
];

/** Headline numbers for the stats strip, each with where it comes from. */
export const MISSION_STATS: { value: string; label: string; source: string }[] = [
  { value: '1,404', label: 'test functions in Bae', source: 'training-agents: 89 test files' },
  { value: '95', label: 'tests in Warden', source: 'warden test suite' },
  { value: '0.852', label: 'RAG hit@1 after rerank', source: 'rag-lab golden set, 54 questions' },
  { value: '8', label: 'public demos to try', source: 'live-demos on GitHub Pages, the Live Interpreter page and the Hugging Face Space' },
];
