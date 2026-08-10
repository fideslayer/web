// cspell:disable

export const RUNS_TRANSLATIONS = {
  en: {
    "ui.runs.title": "Runs",
    "ui.runs.showArchived": "Show archived ({count})",
    "ui.runs.none": "No runs yet.",
    "ui.runs.noActive": "No active runs.",
    "ui.runs.agent": "agent {score}",
    "ui.runs.archived": "archived",
    "ui.runs.flows": "Flows",
  },
  es: {
    "ui.runs.title": "Ejecuciones",
    "ui.runs.showArchived": "Mostrar archivadas ({count})",
    "ui.runs.none": "Aún no hay ejecuciones.",
    "ui.runs.noActive": "No hay ejecuciones activas.",
    "ui.runs.agent": "agente {score}",
    "ui.runs.archived": "archivada",
    "ui.runs.flows": "Flujos",
  },
  he: {
    "ui.runs.title": "הרצות",
    "ui.runs.showArchived": "הצגת הרצות בארכיון ({count})",
    "ui.runs.none": "אין עדיין הרצות.",
    "ui.runs.noActive": "אין הרצות פעילות.",
    "ui.runs.agent": "סוכן {score}",
    "ui.runs.archived": "בארכיון",
    "ui.runs.flows": "זרימות",
  },
} as const;

export type RunsTranslationKey = keyof typeof RUNS_TRANSLATIONS.en;
