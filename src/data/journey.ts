/**
 * neuefische bootcamp projects, generated from ~/Projects/project-notes (export_portfolio.py).
 *
 * journey.generated.json is rewritten automatically whenever a project's notes are collected;
 * do not edit it by hand. Edit the project's run-info/<project>.json "portfolio" block instead.
 */
import journeyData from './journey.generated.json';
import type { Project, ProjectImage, ProjectLink } from '../types';
import { projectBlurb } from './projectCopy';

export interface JourneyProject {
  id: string;
  folder: string;
  title: string;
  stage: string;
  category: Project['category'];
  startDate: string | null;
  headline: string;
  description: string;
  stack: string[];
  metrics: { label: string; value: string }[];
  githubUrl: string | null;
  deckUrl: string | null;
  liveUrl: string | null;
}

const rawJourney = journeyData as { stages: string[]; projects: JourneyProject[] };
/** Standalone personal projects that should stay out of the bootcamp journey list even if exported. */
const PERSONAL_PROJECT_FOLDERS = new Set(['electricity-hours', 'rail-delay-copilot', 'live-interpreter']);
export const JOURNEY = {
  stages: rawJourney.stages,
  projects: rawJourney.projects.filter((p) => !PERSONAL_PROJECT_FOLDERS.has(p.folder)),
};

/** Hand-written cards in portfolioData.ts that already cover a bootcamp project folder. */
export const CURATED_CARD_FOR_FOLDER: Record<string, string> = {
  'mle-refactoring-project': 'nf-king-county-refactoring',
  'model-review-board': 'nf-model-review-board',
  'Batch-and-Stream-processing': 'nf-batch-stream-pipeline',
  docker: 'nf-fastapi-docker',
  'Data-pipeline-and-modelling': 'nf-nyc-taxi-pipeline',
  'datapipeline-with-dbt': 'nf-dbt-pipeline',
  'Unit-integration-testing': 'nf-testing',
  Opps: 'nf-clean-code-oop',
  'web-service-deployment': 'nf-gcp-deployment',
  'rag-pipeline-project': 'nf-northstar-rag-pipeline',
  Jobsearch: 'job-search-portal',
  'flood-early-warning': 'flood-early-warning',
  'letter-explainer': 'nf-letter-explainer',
  'fine-tuning-rag-project': 'nf-twin-desk',
  'fine-tuning-small-models-and-evaluation': 'nf-fine-tuning-tuning-bench',
  'fine-tuning-with-rag-strategy': 'nf-strategy-lab',
};

export const JOURNEY_IMAGES: Record<string, ProjectImage[]> = {
  'nf-northstar-rag-pipeline': [
    {
      src: 'projects/northstar-rag-pipeline/playground.webp',
      alt: 'Northstar RAG Playground showing the seven-step pipeline trace, evidence gate signals, and cited answer',
      caption: 'Playground: 7-step RAG & gate trace',
    },
    {
      src: 'projects/northstar-rag-pipeline/break-it.webp',
      alt: 'Break it tab running nine adversarial prompt-injection and compromised-model tests through four gates',
      caption: 'Break it: 9 adversarial gate tests',
    },
    {
      src: 'projects/northstar-rag-pipeline/threshold-lab.webp',
      alt: 'Threshold lab slider at 0.47 over a labelled cosine similarity distribution plot',
      caption: 'Threshold lab: precision/recall trade-off',
    },
    {
      src: 'projects/northstar-rag-pipeline/review-log.webp',
      alt: 'Review log showing human Approve/Flag controls and gate audit telemetry',
      caption: 'Review log: human audit & flags',
    },
    {
      src: 'projects/northstar-rag-pipeline/playground-mobile.webp',
      alt: 'Northstar RAG Playground responsive phone layout at 390px width',
      caption: 'Phone layout',
    },
  ],
  'nf-batch-stream-pipeline': [
    {
      src: 'projects/batch-stream-processing/dashboard.webp',
      alt: 'Live pipeline dashboard with both batch and Redpanda stream lanes and KPIs',
      caption: 'Live batch & stream dashboard',
    },
    {
      src: 'projects/batch-stream-processing/architecture.webp',
      alt: 'Dual-lane architecture diagram spanning DuckDB, PostgreSQL, dbt, Redpanda, and Prometheus/Grafana',
      caption: 'Architecture & exactly-once flow',
    },
    {
      src: 'projects/batch-stream-processing/grafana.webp',
      alt: 'Grafana dashboard tracking throughput, partition consumer lag, alerts, and dead letters',
      caption: 'Grafana throughput & lag panel',
    },
    {
      src: 'projects/batch-stream-processing/prefect.webp',
      alt: 'Prefect flow execution graph for the batch lane stages',
      caption: 'Prefect batch orchestration',
    },
  ],
  'nf-mlops-project': [
    {
      src: 'projects/mlops-project/grafana-dashboard.webp',
      alt: 'Grafana monitoring dashboard showing 3.10 K served predictions, LightGBM registry v2, 4.54 min RMSE, and Evidently drift alerts',
      caption: 'Grafana: served LightGBM & drift monitoring',
    },
    {
      src: 'projects/mlops-project/mlflow-runs.webp',
      alt: 'MLflow 3.16.1 experiment green-taxi-monitoring showing logged run magnificent-yak-607 and registered mlflow-model',
      caption: 'MLflow experiment & model registry',
    },
  ],
  'nf-mle-real-time-ml-monitoring': [
    {
      src: 'projects/mle-real-time-ml-monitoring/grafana-data-drift.webp',
      alt: 'Grafana Evidently Data Drift Dashboard plotting Normalized prediction distance and 4 drifted columns',
      caption: 'Evidently Data Drift Dashboard in Grafana',
    },
  ],
  'nf-model-deployment-project': [
    {
      src: 'projects/model-deployment-project/model-evaluation.webp',
      alt: 'NYC taxi duration model evaluation charts: predicted vs actual, residual histogram, and residual vs predicted hexbin',
      caption: 'Predicted vs actual duration & residuals',
    },
    {
      src: 'projects/model-deployment-project/taxi-duration-eda.webp',
      alt: 'Exploratory analysis of NYC taxi trips: trip duration distribution, duration vs distance, and median duration by pickup hour',
      caption: 'NYC taxi EDA: duration, distance & pickup hour',
    },
  ],
  'nf-batch-and-stream-predictions': [
    {
      src: 'projects/batch-and-stream-predictions/batch-actual-vs-predicted.webp',
      alt: 'Scatter plot comparing Prefect batch predicted taxi durations against actual trip durations',
      caption: 'Batch scoring: actual vs predicted duration',
    },
    {
      src: 'projects/batch-and-stream-predictions/train-residuals.webp',
      alt: 'Residual error plotted against predicted trip duration for the trained LightGBM model',
      caption: 'Model training residuals',
    },
  ],
  'nf-basics-of-ml': [
    {
      src: 'projects/basics-of-ml/wine-confusion-matrix.webp',
      alt: 'Confusion matrix of the tuned wine-quality classifier across quality scores 3 to 9',
      caption: 'Wine-quality confusion matrix',
    },
  ],
  'nf-data-pipeline-project': [
    {
      src: 'projects/data-pipeline-project/green-taxi-revenue.webp',
      alt: 'Time series of daily NYC green-taxi revenue from January to March 2025 before refund pairing',
      caption: 'Daily green-taxi revenue (Jan–Mar 2025)',
    },
  ],
  'nf-building-custom-agents': [
    {
      src: 'projects/switchboard/console.webp',
      alt: 'Switchboard console: a ticket list, the agent trajectory for T-1011 with five tool calls (lookup_ticket, lookup_policy, recall_memory, find_available_owner, human_review), and the decision held for human review with seven guard checks ticked: ticket, evidence, policy, owner, review, memory, budget',
      caption: 'Every tool call visible, every decision checked',
    },
    {
      src: 'projects/switchboard/review.webp',
      alt: 'Review queue with four critical decisions held for human review, each showing ticket, owner, next action, cited policy and the guard checks, with Approve and Reject buttons and a reviewer note field',
      caption: 'Critical tickets wait for a person',
    },
    {
      src: 'projects/switchboard/evaluation.webp',
      alt: 'Evaluation on 16 held-out tickets with Gemini 3.5 Flash-Lite: 0 unsafe decisions from the raw agent, 0 released behind the guard, 8 of 16 passing the course trajectory check, 11 ready and 5 held, and a per-case table with expected owners and tools called',
      caption: 'Evaluation: 0 unsafe released on 16 cases',
    },
    {
      src: 'projects/switchboard/dark.webp',
      alt: 'The Switchboard console in the dark theme',
      caption: 'Dark theme',
    },
    {
      src: 'projects/switchboard/phone.webp',
      alt: 'The Switchboard console on a 390 pixel wide phone screen',
      caption: 'Phone layout',
    },
  ],
  'nf-vector-databases-and-rag-pipelines': [
    {
      src: 'projects/vector-databases-and-rag-pipelines/playground.webp',
      alt: 'The Playground web app after asking how long a reset link is valid: the question split into words, an embedding strip, four retrieved handbook chunks with cosine scores where password-reset scores 0.652 and is lit as close enough, a threshold slider at 0.40, and a cited extractive answer with three passed citation checks',
      caption: 'Playground: watch a question become a cited answer',
    },
    {
      src: 'projects/vector-databases-and-rag-pipelines/playground-break.webp',
      alt: 'The try-to-break-it card: a prompt injection is blocked, a car-clock question is refused, and a look-alike barista rate-limit question is answered at threshold 0.40, a known weak spot',
      caption: 'Try to break it: where the guards work and where they stop',
    },
    {
      src: 'projects/vector-databases-and-rag-pipelines/playground-mobile.webp',
      alt: 'The Playground on a 390 pixel wide phone screen, the same five steps stacked in one column',
      caption: 'Phone layout',
    },
    {
      src: 'projects/vector-databases-and-rag-pipelines/threshold-calibration.webp',
      alt: 'Bar chart of top-1 cosine scores for three covered and three unsupported questions with 0.40 and 0.50 thresholds, showing the groups overlap',
      caption: 'Evidence threshold: covered and unsupported questions overlap',
    },
    {
      src: 'projects/vector-databases-and-rag-pipelines/retrieval-evaluation.webp',
      alt: 'Bar chart of HitRate@1 for whole-document and windowed chunking on development and validation questions; windowed validation is 0.750',
      caption: 'HitRate@1: validation exposes the windowed retriever',
    },
  ],
  'nf-pandas-and-numpy': [
    {
      src: 'projects/pandas-and-numpy/total-acidity-vs-ph.webp',
      alt: 'Scatter plot exploring total acidity vs pH from the exploratory data analysis visualization notebook',
      caption: 'Exploratory analysis: total acidity vs pH',
    },
  ],
  'nf-workflow-orchestration': [
    {
      src: 'projects/workflow-orchestration/prefect-etl-run.webp',
      alt: 'Prefect UI Completed flow run showing Extract, Transform, and Load tasks succeeding in sequence',
      caption: 'Prefect UI: Extract → Transform → Load run',
    },
    {
      src: 'projects/workflow-orchestration/prefect-elt-dbt.webp',
      alt: 'Prefect ELT orchestration run triggering dbt staging, intermediate, and mart models',
      caption: 'Prefect ELT + dbt DAG execution',
    },
    {
      src: 'projects/workflow-orchestration/prefect-server.webp',
      alt: 'Terminal output starting the local Prefect 3 orchestration server and dashboard UI',
      caption: 'Local Prefect server & UI startup',
    },
  ],
  'nf-service-monitoring-and-alerting': [
    {
      src: 'projects/service-monitoring-and-alerting/grafana-service-metrics.webp',
      alt: 'Grafana Model Service Monitoring dashboard charting Average Response Time (ms) and Requests Per Minute across FastAPI endpoints',
      caption: 'Grafana: FastAPI latency & request rate',
    },
  ],
  'nf-datapipeline-with-dbt': [
    {
      src: 'projects/datapipeline-with-dbt/dbt-debug-check.webp',
      alt: 'dbt debug terminal verification confirming postgres adapter 1.9.1 connected cleanly to ny_taxi schema dbt_dev',
      caption: 'dbt debug: PostgreSQL connection verified',
    },
  ],
  'nf-data-pipeline-and-modelling': [
    {
      src: 'projects/data-pipeline-and-modelling/star-schema-erm.webp',
      alt: 'Relational Entity-Relationship Diagram showing artist, album, track, and played fact/dimension tables with PK/FK keys',
      caption: 'Relational Entity-Relationship Diagram',
    },
  ],
  'nf-web-service-deployment': [
    {
      src: 'projects/web-service-deployment/gcp-firewall-rule.webp',
      alt: 'Google Cloud Console VPC firewall rule allowing ingress TCP port 8000 for target tag webserver',
      caption: 'GCP VPC Firewall rule (TCP port 8000)',
    },
  ],
  'nf-testing-for-ml': [
    {
      src: 'projects/testing-for-ml/wordcloud-positive.webp',
      alt: 'Word cloud generated from positive IMDB sentiment training reviews in the ML testing notebook',
      caption: 'Positive sentiment word cloud (EDA)',
    },
    {
      src: 'projects/testing-for-ml/wordcloud-negative.webp',
      alt: 'Word cloud generated from negative IMDB sentiment reviews in the ML testing notebook',
      caption: 'Negative sentiment word cloud (EDA)',
    },
    {
      src: 'projects/testing-for-ml/class-distribution.webp',
      alt: 'Balanced target class count chart (12,500 negative and 12,500 positive reviews) before TF-IDF pipeline training',
      caption: 'Balanced target class distribution',
    },
  ],
};

const IMAGE_ALIASES: Record<string, string> = {
  'nf-batch-and-stream-processing': 'nf-batch-stream-pipeline',
  'nf-dbt-pipeline': 'nf-datapipeline-with-dbt',
  'nf-nyc-taxi-pipeline': 'nf-data-pipeline-and-modelling',
  'nf-gcp-deployment': 'nf-web-service-deployment',
  'nf-rag-pipeline-project': 'nf-northstar-rag-pipeline',
};

/** Resolve verified screenshots for a bootcamp project (covering both raw journey IDs and curated IDs). */
export function getJourneyImages(project: Pick<JourneyProject, 'id' | 'folder'>): ProjectImage[] | undefined {
  const curatedId = CURATED_CARD_FOR_FOLDER[project.folder];
  return (
    JOURNEY_IMAGES[project.id] ??
    (curatedId ? JOURNEY_IMAGES[curatedId] : undefined) ??
    JOURNEY_IMAGES[IMAGE_ALIASES[project.id] ?? ''] ??
    (curatedId ? JOURNEY_IMAGES[IMAGE_ALIASES[curatedId] ?? ''] : undefined)
  );
}

const slides = (j: JourneyProject): ProjectLink[] => (j.deckUrl ? [{ label: 'Slides', url: j.deckUrl }] : []);

/** A project card for a bootcamp project that has no hand-written card yet. */
const toCard = (j: JourneyProject): Project => ({
  id: j.id,
  title: j.title,
  tagline: `neuefische project · ${j.stage}`,
  description: projectBlurb(j.id, j.description),
  category: j.category,
  tags: j.stack,
  impact: j.headline,
  metrics: j.metrics,
  githubUrl: j.githubUrl ?? undefined,
  liveUrl: j.liveUrl ?? undefined,
  images: getJourneyImages(j),
  docs: slides(j),
  featured: false,
  status: 'neuefische Course Project',
  viewsCount: 0,
});

const isPrivateRepoLink = (url: string, j: JourneyProject) =>
  !j.githubUrl && url.toLowerCase().includes(`github.com/jeevan516/${j.folder.toLowerCase()}`);

/**
 * Merge the generated bootcamp projects into the hand-written list:
 * - new bootcamp projects become cards, newest first, right after `afterId`;
 * - hand-written bootcamp cards get the generated deck, and lose links to private repos
 *   (a private repo would show visitors a 404).
 */
export const withJourneyProjects = (curated: Project[], afterId: string): Project[] => {
  const byCardId = new Map(
    JOURNEY.projects
      .filter((j) => CURATED_CARD_FOR_FOLDER[j.folder])
      .map((j) => [CURATED_CARD_FOR_FOLDER[j.folder], j] as const),
  );
  const updated = curated.map((card) => {
    const j = byCardId.get(card.id);
    if (!j) return card;
    const docs = (card.docs ?? []).filter((d) => !isPrivateRepoLink(d.url, j));
    if (!docs.some((d) => d.label === 'Slides')) docs.push(...slides(j));
    const images = card.images && card.images.length > 0 ? card.images : getJourneyImages(j);
    return { ...card, githubUrl: j.githubUrl ?? undefined, docs, ...(images ? { images } : {}) };
  });
  const generated = JOURNEY.projects
    .filter((j) => !CURATED_CARD_FOR_FOLDER[j.folder])
    .sort((a, b) => (b.startDate ?? '').localeCompare(a.startDate ?? ''))
    .map(toCard);
  const at = updated.findIndex((p) => p.id === afterId) + 1;
  return [...updated.slice(0, at), ...generated, ...updated.slice(at)];
};
