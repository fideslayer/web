const repositories = {
  method: "GET",
  template: "/systems/{system_id}/github-repositories",
};

/** The app spans of a failed registry call or an unlinked repository. The reporter starts them; the exporter keeps them. */
export const FAILURE_SPANS = {
  repositoryList: {
    ...repositories,
    name: "system.repositories.list_failed",
  },
  repositoryNotLinked: {
    ...repositories,
    name: "system.repositories.not_linked",
  },
  startMissingRuns: {
    name: "system.pr_validations.start_missing_runs_failed",
    method: "POST",
    template: "/systems/{system_id}/pr-validations/missing-runs",
  },
  runEvidence: {
    name: "run.evidence.load_failed",
    method: "GET",
    template: "/runs/{run_id}/evidence",
  },
};
