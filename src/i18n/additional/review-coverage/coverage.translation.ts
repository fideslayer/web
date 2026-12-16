// cspell:disable

export const COVERAGE_TRANSLATIONS = {
  en: {
    "ui.coverage.emptyTitle": "Change coverage",
    "ui.coverage.emptyDescription":
      "No changes configured yet. Create a run flow to start coverage.",
    "ui.coverage.eyebrow": "Run coverage",
    "ui.coverage.title": "Meaningful product changes",
    "ui.coverage.environment": "Environment",
    "ui.coverage.goal": "Goal",
    "ui.coverage.latestRun": "Latest run",
    "ui.coverage.missing": "Missing",
    "ui.coverage.none": "None",
    "ui.coverage.start": "Start run",
    "ui.coverage.retry": "Retry coverage",
    "ui.coverage.startFailed":
      "We could not start this Run. Check the Flow configuration and try again.",
    "ui.coverage.open": "Open result",
    "ui.coverage.reasonMissingUrl": "Missing integrated environment URL.",
    "ui.coverage.reasonMissingGoal": "Missing run flow goal.",
    "ui.coverage.reasonNoRun": "No run covers this change yet.",
    "ui.coverage.reasonRunning": "Latest run is still active.",
    "ui.coverage.reasonAccepted": "Human review recorded: {decision}.",
    "ui.coverage.reasonStale":
      "Latest Report predates the current change context.",
    "ui.coverage.reasonBlocked":
      "Latest run lacks trustworthy Report evidence.",
    "ui.coverage.reasonReady": "Latest Report is ready for human review.",
    "ui.coverage.state.needsRun": "needs run",
    "ui.coverage.state.running": "running",
    "ui.coverage.state.ready": "ready for decision",
    "ui.coverage.state.blocked": "blocked",
    "ui.coverage.state.stale": "stale",
    "ui.coverage.state.accepted": "accepted",
  },
} as const;

export type CoverageTranslationKey = keyof typeof COVERAGE_TRANSLATIONS.en;
