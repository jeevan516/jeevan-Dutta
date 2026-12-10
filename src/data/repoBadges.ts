/**
 * Verified latest GitHub Actions CI/CD workflow status observed on public repositories.
 */
export interface VerifiedRepoCI {
  workflow: string;
  label: string;
}

export const VERIFIED_CI_REPOS: Record<string, VerifiedRepoCI> = {
  'https://github.com/jeevan516/mle-refactoring-project': { workflow: 'Docker Image CI', label: 'CI passing' },
  'https://github.com/jeevan516/Opps': { workflow: 'Notebooks', label: 'CI passing' },
  'https://github.com/jeevan516/langchain-examples': { workflow: 'CI', label: 'CI passing' },
  'https://github.com/jeevan516/mlops-project': { workflow: 'CD', label: 'CI/CD passing' },
  'https://github.com/jeevan516/github-actions-and-cicd': { workflow: 'CML', label: 'CML CI passing' },
  'https://github.com/jeevan516/model-deployment-project': { workflow: 'CI', label: 'CI passing' },
  'https://github.com/jeevan516/rag-pipeline-project': { workflow: 'ci', label: 'CI passing' },
  'https://github.com/jeevan516/live-interpreter': { workflow: 'CI', label: 'CI passing' },
};
