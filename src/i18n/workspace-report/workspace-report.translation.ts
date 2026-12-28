import { REPORT_FORM_TRANSLATIONS } from "../report-form/report-form.translation";
// cspell:disable
import { WORKSPACE_REPORT_FEEDBACK_TRANSLATIONS } from "./workspace-report-feedback.translation";
import { WORKSPACE_REPORT_VERSION_TRANSLATIONS } from "./workspace-report-version.translation";

export const WORKSPACE_REPORT_TRANSLATIONS = {
  en: {
    ...WORKSPACE_REPORT_FEEDBACK_TRANSLATIONS.en,
    ...WORKSPACE_REPORT_VERSION_TRANSLATIONS.en,
    "ui.workspaceReports.eyebrow": "Workspace reports",
    "ui.workspaceReports.title": "Reports",
    "ui.workspaceReports.description":
      "Reusable report templates define the questions and evidence a Validation should collect.",
    "ui.workspaceReports.create": "Create report",
    "ui.workspaceReports.edit": "Edit report",
    "ui.workspaceReports.loading": "Loading report…",
    "ui.workspaceReports.noDescription": "No description",
    "ui.workspaceReports.delete": "Delete",
    "ui.workspaceReports.createVersion": "Create version",
    "ui.workspaceReports.versionCreated": "Report version created",
    "ui.workspaceReports.empty":
      "No workspace reports yet. Create one before starting a Validation.",
    "ui.workspaceReports.setup.eyebrow": "4. Report",
    "ui.workspaceReports.setup.help":
      "Choose at least one saved workspace Report. Its questions and evidence requirements are attached to the new Validation.",
    "ui.workspaceReports.setup.title": "Select reports",
    "ui.workspaceReports.setup.description":
      "Reports are reusable. Edit or create them outside this run setup.",
    "ui.workspaceReports.setup.availableAria": "Available workspace reports",
    "ui.workspaceReports.setup.defaultDescription": "Reusable report template",
    "ui.workspaceReports.setup.empty":
      "No workspace reports exist yet. Create a report before starting this Validation.",
    ...REPORT_FORM_TRANSLATIONS.en,
  },
} as const;

export type WorkspaceReportTranslationKey =
  keyof (typeof WORKSPACE_REPORT_TRANSLATIONS)["en"];
