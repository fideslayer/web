import recommendedIncremental from "eslint-config-agent/recommended-incremental";
import i18next from "eslint-plugin-i18next";

export default [
  // Tooling config files are checked by their owning CLIs, not the app tsconfig
  // that powers typed linting for source files.
  { ignores: ["vite.config.ts", ".storybook/**"] },
  ...recommendedIncremental,
  {
    files: [
      "src/components/RunDetailArtifacts/RunDetailArtifacts.tsx",
      "src/components/RunDetailSections/RunComparisonSection.tsx",
      "src/components/ReleaseReview/ReleaseSynthesisCard.tsx",
      "src/components/RunSetupPage/ChangeContextSetup.tsx",
      "src/components/RunSetupPage/FlowGoalSetup.tsx",
      "src/components/RunSetupPage/IntegratedEnvironmentSetup.tsx",
      "src/components/RunSetupPage/PreRunPreview.tsx",
      "src/components/RunDetail/RunProgressCard.tsx",
      "src/components/RunDetailSections/AgentReportReviewSummary.tsx",
      "src/components/RunDetailSections/EvidenceCaptureSummary.tsx",
      "src/components/SettingsPage/EnvironmentCreateModal.tsx",
      "src/components/SettingsPage/SystemAccessPolicyEditor.tsx",
      "src/components/SettingsPage/SystemAccessSummary.tsx",
      "src/components/SettingsPage/SystemMembersManager.tsx",
      "src/components/ConfidenceSpeedometer/ConfidenceSpeedometerPage.tsx",
      "src/components/ReleaseReview/ReleaseRunProgress.tsx",
    ],
    plugins: { i18next: i18next.rules ? i18next : i18next.default },
    rules: {
      "i18next/no-literal-string": ["error", {
        framework: "react",
        mode: "jsx-only",
        "jsx-attributes": { include: ["aria-label", "placeholder", "title", "alt"] },
      }],
    },
  },
];
