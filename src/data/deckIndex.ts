/** Auto-generated registry of bundled .pptx decks so UI cards stay lazy without pulling decks.generated.json. */
export const KNOWN_DECK_FILES = new Set<string>([
  'decks/Basics-of-ml.pptx',
  'decks/Building-custom-agents.pptx',
  'decks/Batch-and-Stream-processing.pptx',
  'decks/Data-pipeline-and-modelling.pptx',
  'decks/Data-pipeline-project.pptx',
  'decks/Opps.pptx',
  'decks/Testing-for-ml.pptx',
  'decks/Unit-integration-testing.pptx',
  'decks/Vector-databases-and-rag-pipelines.pptx',
  'decks/Workflow-orchestration.pptx',
  'decks/api-ml-deployment.pptx',
  'decks/batch-and-stream-predictions.pptx',
  'decks/datapipeline-with-dbt.pptx',
  'decks/docker.pptx',
  'decks/electricity-hours.pptx',
  'decks/flood-early-warning.pptx',
  'decks/github-actions-and-cicd.pptx',
  'decks/mle-real-time-ml-monitoring.pptx',
  'decks/mle-refactoring-project.pptx',
  'decks/mlops-project.pptx',
  'decks/model-deployment-project.pptx',
  'decks/model-review-board.pptx',
  'decks/monitoring-in-ml.pptx',
  'decks/pandas-and-numpy.pptx',
  'decks/prompt-engineering.pptx',
  'decks/rag-pipeline-project.pptx',
  'decks/letter-explainer.pptx',
  'decks/fine-tuning-small-models-and-evaluation.pptx',
  'decks/fine-tuning-with-rag-strategy.pptx',
  'decks/fine-tuning-rag-project.pptx',
  'decks/live-interpreter.pptx',
  'decks/rail-delay-copilot.pptx',
  'decks/service-monitoring-and-alerting.pptx',
  'decks/web-service-deployment.pptx',
]);

export function hasDeckPreview(url: string | null | undefined): boolean {
  if (!url) return false;
  return KNOWN_DECK_FILES.has(url.replace(/^\.\//, ''));
}
