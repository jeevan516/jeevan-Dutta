/**
 * Problem -> solution -> result, one short sentence each, for every project card.
 *
 * Hand-written copy keyed by project id (journey ids "nf-*" from journey.generated.json, or the
 * card ids in portfolioData.ts). Sources:
 * - bootcamp projects: ~/Projects/project-notes/notes/<folder>.md ("Project" = problem,
 *   "Approach" = solution); the result line is the generated `headline` (real numbers from the run).
 * - other projects: only facts already on the card (description, impact, metrics).
 *
 * `result`: omitted = use the generated headline (bootcamp) or the card's `impact`;
 * `null` = the card has no measured result, so no result line is shown.
 * When a project is re-run and its numbers change, update its line here.
 */
import type { Project } from '../types';
import { JOURNEY, CURATED_CARD_FOR_FOLDER } from './journey';

export interface ProjectCase {
  problem: string;
  solution: string;
  result?: string | null;
}

export const PROJECT_CASES: Record<string, ProjectCase> = {
  // ---- neuefische bootcamp (keyed by journey id) -------------------------------------------------
  'nf-opps': {
    problem: 'Hard-to-read Python is costly to maintain.',
    solution: 'Refactored “bad example” code into clear names, small functions, classes and validated Pydantic models across 20 exercises, without changing what it does.',
  },
  'nf-pandas-and-numpy': {
    problem: 'Real CSV data is messy: it has to be cleaned before it can answer questions.',
    solution: 'Loaded, cleaned, grouped and plotted five real datasets with pandas, ending in an exploratory analysis of February 2014 bike-share trips.',
  },
  'nf-unit-integration-testing': {
    problem: 'How do you know data code keeps working after a change?',
    solution: 'Packaged the code in a source layout and covered it with parametrized pytest unit tests, data tests and integration tests against real files and SQLite.',
  },
  'nf-docker': {
    problem: 'A user-directory web service needs a typed API, a database and one way to start both.',
    solution: 'Built a typed FastAPI CRUD API on PostgreSQL, packaged it with Docker and ran API and database as one Docker Compose stack with health checks.',
  },
  'nf-mle-refactoring-project': {
    problem: 'A working but messy notebook predicts King County house prices, but none of it can be reused or tested.',
    solution: 'Moved cleaning, features and the model into a tested Python package, checked it against the notebook baseline, and added a FastAPI app, Docker Compose and CI.',
  },
  'nf-model-review-board': {
    problem: 'An ML team has to review model predictions before another department uses them.',
    solution: 'Built a Flask + SQLAlchemy CRUD app with a status dashboard and health check, tested it with pytest and deployed it on Render with managed PostgreSQL.',
  },
  'nf-web-service-deployment': {
    problem: 'A Dockerised web app has to move from a laptop to the cloud and be reachable from a browser.',
    solution: 'Ran the FastAPI image on a Google Cloud VM connected to Cloud SQL PostgreSQL 14 over a private IP, with every step scripted in a gcloud deploy script.',
  },
  'nf-data-pipeline-and-modelling': {
    problem: 'One raw table of a month of NYC yellow-taxi trips is hard to query for analytics.',
    solution: 'Loaded the Parquet file into PostgreSQL in 100,000-row chunks with a Python ETL script and remodelled it into five dimensions and one fact table.',
  },
  'nf-datapipeline-with-dbt': {
    problem: 'Raw NYC taxi rides have to become tested analytics tables inside Postgres.',
    solution: 'Modelled staging, intermediate and mart layers in dbt with a seed and data tests, and ran loader, dbt build and dashboard as one Docker stack.',
  },
  'nf-workflow-orchestration': {
    problem: 'Data jobs need to run on a schedule, retry on failure and be visible when they break.',
    solution: 'Orchestrated an ETL and an ELT pipeline for NYC taxi data with Prefect: retried loads into PostgreSQL, dbt transforms and scheduled deployments, checked in GitHub Actions.',
  },
  'nf-batch-and-stream-processing': {
    problem: 'When should data be processed all at once, and when one event at a time?',
    solution: 'Processed the same NYC taxi rides as a daily Prefect batch into Postgres and dbt, and as a live Redpanda stream with 3 exactly-once processors, watched by Prometheus and Grafana.',
  },
  'nf-data-pipeline-project': {
    problem: 'How much revenue did NYC green taxis take per day from January to March 2025?',
    solution: 'An ETL pipeline downloads the monthly trip files, turns each data finding into a tested cleaning rule and writes one revenue figure per day, as a CLI or a Prefect flow.',
  },
  'nf-prompt-engineering': {
    problem: 'How do you get support-triage answers from an LLM that you can trust and compare?',
    solution: 'Ran a baseline, a stricter and a few-shot LangChain prompt on the same evaluation set against a Groq-hosted model, then switched the output to JSON.',
  },
  'nf-basics-of-ml': {
    problem: 'Refresh the core scikit-learn workflow: split, fit, evaluate, pick metrics, scale and tune.',
    solution: 'Compared baselines and tuned models on movie revenue and wine quality, then served the tuned gradient-boosting model with FastAPI in Docker, checked in CI.',
  },
  'nf-testing-for-ml': {
    problem: 'Can a machine-learning model be trusted beyond its accuracy score?',
    solution: 'Tested an IMDb sentiment classifier on behaviour, code and data (Great Expectations) and as a FastAPI service, trained by a Prefect + MLflow pipeline.',
  },
  'nf-batch-and-stream-predictions': {
    problem: 'How do you use one trained model for both scheduled batch scoring and live requests?',
    solution: 'Registered a taxi trip-duration model in MLflow and loaded that same model in a monthly Prefect batch flow and in a FastAPI endpoint.',
  },
  'nf-api-ml-deployment': {
    problem: 'How do you make a trained model usable by other programs?',
    solution: 'Registered a taxi-duration model in MLflow under the alias “production” and served it with FastAPI, first with uvicorn, then with MLflow and the API in Docker Compose.',
  },
  'nf-model-deployment-project': {
    problem: 'Predict how long a NYC yellow-taxi trip will take, and serve the model as an API.',
    solution: 'Cleaned January 2025 trips with 9 checked rules, compared six approaches tracked in MLflow, tuned with Optuna and served a HistGradientBoosting model with FastAPI.',
  },
  'nf-github-actions-and-cicd': {
    problem: 'Code tests alone cannot show whether a model change is safe to merge.',
    solution: 'Every pull request runs the unit tests, checks the data version against DVC, trains the XGBoost model and posts its metrics as a comment with CML.',
  },
  'nf-jobsearch': {
    problem: 'Checking career pages by hand is slow, and an old auto-apply had marked 1,040 jobs as submitted without any confirmed delivery.',
    solution: 'Every IT and AI job around Hamburg and Stade is scored against my 13 real CVs; letter, answers and CV are prepared from CV facts only and nothing is sent until I approve.',
  },
  'nf-mle-real-time-ml-monitoring': {
    problem: 'Is a deployed taxi trip-duration model still seeing the data it was trained on?',
    solution: 'The FastAPI model service forwards every prediction to an Evidently service that compares the latest 250 events with a reference set; Prometheus scrapes both and Grafana shows the drift.',
  },
  'nf-monitoring-in-ml': {
    problem: 'Taxi trips get longer and busy zones change, so a trip-duration model drifts unless something measures it and raises an alert.',
    solution: 'A Prefect flow scores each new month, runs Evidently and stores the drift in Postgres; Prometheus rules and Grafana raise alerts, and the model is retrained when drift justifies it.',
  },
  'nf-service-monitoring-and-alerting': {
    problem: 'Is a deployed model service up, fast and error-free, and does someone hear about it when it is not?',
    solution: 'A FastAPI spam classifier exposes request metrics; Prometheus scrapes them and fires an InstanceDown alert, and the Grafana dashboard got two new panels for failed requests and p95 latency.',
  },
  'nf-mlops-project': {
    problem: 'A green-taxi trip-duration notebook has to become a reproducible train, serve and monitor workflow.',
    solution: 'Training code versioned with DVC and MLflow, a FastAPI API with Prometheus metrics and a Grafana dashboard, Evidently drift checks on logged requests, and CI that retrains on every push.',
  },
  'nf-building-custom-agents': {
    problem: 'Can an LLM agent route support tickets safely?',
    solution: 'A PydanticAI agent proposes ticket, owner, policy and reply; a guard with seven rules checks it against trusted data, holds critical tickets for a person and releases only approved or verified decisions.',
  },
  'nf-agents-project': {
    problem: 'Can a support assistant act on tickets from approved policy only, remember follow-ups and say so when no policy answers?',
    solution: 'A bounded PydanticAI agent with six typed tools, policy retrieval with stable source IDs and checked citations, customer-scoped memory, step and tool budgets, and an outcome check in code that abstains or hands off.',
  },
  'nf-llm-webservice': {
    problem: 'How do you serve a local LLM as a dependable web API and answer questions about one report without making things up?',
    solution: 'FastAPI over a local model with a Redis cache, fully mocked tests, and a RAG endpoint over a climate report that cites the retrieved pages or answers "I don\'t know".',
  },
  'nf-llm-deployment': {
    problem: 'What does it take to run an LLM API as a container you can trust, and to tell an outage from a failing provider?',
    solution: 'Ran an async FastAPI LLM service in Docker through health and readiness checks, load tests, a deliberate outage and a bad provider key, measured cache hits and cost, and added a keyless local-model provider, a web UI and Docker stacks.',
  },
  'nf-llm-service-obsrvibility': {
    problem: 'When an LLM service gets slower and worse after a release, which numbers show it, and which dashboards hide it?',
    solution: 'Traced every request into spans with tokens, cost and a quality score, split metrics by release (p95 310 → 1,450 ms, quality 0.91 → 0.53), showed error-aware sampling keeps the failure that random sampling drops, and built a chart dashboard in a hardened container.',
  },
  'nf-llm-appllication-project': {
    problem: 'Is a prototype LLM support assistant ready to deploy, and what evidence would prove it?',
    solution: 'Built a typed FastAPI service with a policy-aware cache, bounded provider calls and masked traces, ran all five shared cases live on Groq (5/5, rubric 0.96) and the load profile (40/40, p95 313 ms live, 114 ms hosted on Render), and used a rate-limit trace to recommend "revise".',
  },
  'nf-fine-tuning-small-models-and-evaluation': {
    problem: 'Does fine-tuning a small language model really make it better, and how do you check that honestly?',
    solution: 'Trained a LoRA adapter for SmolLM2-135M on CPU and compared base and adapter on held-out cases with ROUGE-L, BLEU, perplexity and an LLM judge, in a local page called Tuning Bench.',
  },
  'nf-fine-tuning-with-rag-strategy': {
    problem: 'Should a support assistant use RAG, fine-tuning-style adaptation or a hybrid of both?',
    solution: 'Ran RAG-only, few-shot examples (the fine-tuning stand-in) and hybrid on the same support questions with a real Groq model, checked citations and invented facts, and built a learning page, Strategy Lab.',
  },
  'nf-llm-foundations-and-embeddings-': {
    problem: 'How do LLMs and embeddings work underneath, without ML libraries or an API key?',
    solution: 'Six plain-Python notebooks on tokens and cost, TF-IDF vectors and cosine similarity, a local retrieval index over 72 lessons, and a support router that falls back on weak matches.',
  },
  'nf-mcp': {
    problem: 'How does an LLM host discover, call and secure tools in a standard way?',
    solution: 'Built a local MCP server with the official Python SDK (one tool, one resource, one prompt), used it through a real stdio client, and covered transports, OAuth and approval controls.',
  },
  'nf-rag-pipeline-project': {
    problem: 'A support assistant must answer only from approved articles, cite them, and say “I do not know” when the evidence is missing.',
    solution: 'Hybrid retrieval over ten articles, settings chosen on calibration questions before evaluation, and four gates (input, evidence, prompt, citation), evaluated on 16 final questions in a FastAPI playground.',
  },
  'nf-vector-databases-and-rag-pipelines': {
    problem: 'How is a retrieval-augmented generation system built, from chunks to cited answers?',
    solution: 'Five notebooks on one 12-policy handbook: a tuned chunk splitter, cosine search, exact and approximate FAISS indexes, and a LangChain RAG pipeline that answers with citations from a real Groq model.',
  },
  'nf-rail-delay-copilot': {
    problem: 'Trains in Germany are often late, and passengers miss connections without knowing their odds.',
    solution: 'A collector gathers live GTFS-Realtime, DB timetables, weather, radar and holidays around the clock into PostgreSQL, behind a map UI with live delays and a “will I make my train?” check.',
  },
  'nf-letter-explainer': {
    problem: 'People need to know what a German official letter asks of them and by when, without sending a private letter to the cloud.',
    solution: 'Local OCR and English translation for any German letter, a contact card, deadline and amount rules, cited answers for eight official types behind four gates, a scam check, and a search that sends nothing personal.',
  },
  'nf-flood-early-warning': {
    problem: 'How high is the tidal Elbe around Stade now, and how high will it be in the next 6 to 24 hours?',
    solution: 'Step 1 collects 13 PEGELONLINE gauges every 5 minutes into PostgreSQL after a 31-day backfill, with a FastAPI API and a live water-level page; forecasting follows once weeks of history exist.',
  },
  'nf-fine-tuning-rag-project': {
    problem: 'Is a LoRA adapter worth its cost on top of RAG?',
    solution: 'Compared baseline RAG with a RAG + LoRA hybrid (SmolLM2-135M) on the same 14 held-out cases, same evidence and prompt, after a leakage audit and a gate calibrated on separate questions.',
  },
  // Bootcamp card with no generated journey entry
  'nf-notebook-to-python': {
    problem: 'Feature engineering written in notebook cells is hard to reuse and can leak information from new data into training.',
    solution: 'Moved it into custom scikit-learn transformers and pipelines fitted on training data only, then into importable modules and scripts (Titanic dataset).',
    result: null,
  },

  // ---- Work, research and personal projects (facts from the cards in portfolioData.ts) ------------
  'master-thesis-zanderlink': {
    problem: 'Distributed control systems need deterministic reaction times between PLCs.',
    solution: 'Designed and simulated in VHDL (Xilinx Vivado) a 4-node synchronous serial network, 1 master and 3 slaves, over EIA-485.',
  },
  'rag-lab': {
    problem: 'Answer questions over a 54-section handbook, and measure whether each retrieval change actually helps.',
    solution: 'Structure-aware chunking, Qdrant and pgvector behind one interface, hybrid search with reranking, a 54-question golden-set evaluation, an agent, an MCP server and a token and spend view for every answer, all in Docker Compose.',
  },
  'prompt-e': {
    problem: 'Which prompt is better is usually decided by feel, not by evidence.',
    solution: 'Five notebooks with real model calls: prompt contracts, validated JSON output, a ReAct loop, guardrails, and an evaluation of competing prompts on labelled cases.',
  },
  'langchain-examples': {
    problem: 'LangChain is easy to use without understanding what each piece does or costs.',
    solution: 'Five small runnable examples (chain, structured output, tools, RAG, token usage) with offline tests on fake chat models.',
  },
  'bae-assistant': {
    problem: 'An assistant that handles documents, email, calendar and trading data must not misuse or leak them.',
    solution: 'Specialist agents get only the permissions they need, every action is audited, and a deterministic engine, never the LLM, trades a demo account through a risk manager.',
    result: null,
  },
  'job-search-portal': {
    problem: 'Checking dozens of career pages is slow, fixed "98 % ATS" scores said nothing, and an old auto-apply marked 1,040 jobs as submitted without any confirmed delivery.',
    solution: 'Every job is scored against my 13 real CVs, a review agent writes fit, gaps, letter and answers from CV facts only behind a fact guard, and nothing is sent until I approve and press Send in Gmail.',
    result: '0 applications sent automatically; 400 jobs × 13 CVs scored in under 1.5 s.',
  },
  'docker-portal': {
    problem: 'A web page that controls Docker usually needs access to the Docker socket.',
    solution: 'Only a separate guard service touches the socket and allows just list, inspect, start, stop and restart; the token-protected portal is reachable only from the machine itself.',
    result: null,
  },
  'project-deck-generator': {
    problem: 'Every finished project needs a short slide deck with its real results.',
    solution: 'One Python script generates every deck from the project notes, so the layout stays consistent and the numbers come straight from the projects.',
    result: null,
  },
  'industrial-iot-pipeline': {
    problem: 'Recycling machinery across Material Recovery Facilities needed monitoring and fast incident alerts.',
    solution: 'Deployed a Docker stack at WaDaCon that scrapes sensor telemetry into InfluxDB, shows the KPIs in Grafana and sends threshold alerts to MS Teams.',
  },
  'high-availability-load-balancer': {
    problem: 'Industrial telemetry ingestion had single points of failure.',
    solution: 'Active-redundant HAProxy load balancers with Keepalived VRRP virtual-IP failover, NGINX reverse proxies and HTTP health checks.',
  },
  'pedestrian-trajectory': {
    problem: 'Autonomous driving and robotics need to know where pedestrians will move next.',
    solution: 'LSTM-based sequence models learn spatial-temporal patterns from past motion to predict future trajectories.',
    result: null,
  },
  'plant-anomaly-detection': {
    problem: 'Unplanned machinery stoppages in industrial recycling plants.',
    solution: 'ML pipelines analyse vibration, optical-sorter throughput and thermal telemetry to flag equipment degradation.',
  },
  'gemini-flights': {
    problem: 'An AI flight search and booking assistant needed a backend (RadicalX engineering track).',
    solution: 'REST APIs with FastAPI, SQLAlchemy and Swagger docs, built around Google Gemini on Vertex AI.',
    result: null,
  },
  'aeronautical-simulation': {
    problem: 'Explore flight dynamics and aerodynamic principles with computational models.',
    solution: 'Modelled atmospheric drag and control-surface responses under varying flight conditions with Python’s scientific stack.',
    result: null,
  },
  'ml-research-clausthal': {
    problem: 'Compare supervised and deep-learning methods during the MSc in Informatics at TU Clausthal.',
    solution: 'Classification, regression and neural-network experiments with synthetic-data benchmarks and loss-landscape exploration.',
    result: null,
  },
  'ecommerce-kpi-dashboard': {
    problem: 'Netidentity needed to see where customers drop off and how revenue moves across channels.',
    solution: 'Multi-dimensional Power BI dashboards for customer-journey friction, conversion drop-offs and multi-channel revenue KPIs.',
    result: 'Identified checkout friction points.',
  },
};

/** Hand-written bootcamp cards (portfolioData ids) -> their generated journey project. */
const JOURNEY_FOR_CARD = new Map(
  JOURNEY.projects.map((j) => [CURATED_CARD_FOR_FOLDER[j.folder] ?? j.id, j] as const),
);

/** Problem / solution / result for a project card, or null when no copy exists yet. */
export const caseForProject = (p: Pick<Project, 'id' | 'impact'>): Required<ProjectCase> | null => {
  const journey = JOURNEY_FOR_CARD.get(p.id);
  const c = PROJECT_CASES[p.id] ?? (journey ? PROJECT_CASES[journey.id] : undefined);
  if (!c) return null;
  const result = c.result === undefined ? journey?.headline ?? p.impact ?? null : c.result;
  return { problem: c.problem, solution: c.solution, result };
};

/** Same, for a generated journey project. */
export const caseForJourney = (j: { id: string; headline: string }): Required<ProjectCase> | null => {
  const c = PROJECT_CASES[j.id];
  if (!c) return null;
  return { problem: c.problem, solution: c.solution, result: c.result === undefined ? j.headline : c.result };
};
