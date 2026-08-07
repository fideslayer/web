import type { Meta, StoryObj } from "@storybook/react-vite";
import { RunSetupPage } from "./RunSetupPage";
import { initialRunSetup } from "./runSetup";

const meta = {
  title: "Components/RunSetupPage",
  component: RunSetupPage,
} satisfies Meta<typeof RunSetupPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    activeStepIndex: 2,
    initialState: {
      ...initialRunSetup,
      changeRef: "PR #42",
      changeSummary: "Clearer validation run setup and review surface.",
      environments: [
        {
          id: "staging",
          systemName: "Product web app",
          name: "staging",
          initialPrompt: "Run against https://stg.guidde.com with the shared release-owner account.",
        },
        {
          id: "prod",
          systemName: "Product web app",
          name: "prod",
          initialPrompt: "Run against https://app.guidde.com and avoid destructive actions.",
        },
        {
          id: "marketing-qa",
          systemName: "Marketing website",
          name: "qa",
          initialPrompt: "Run against https://qa.marketing.example.com with QA seeded data.",
        },
      ],
      selectedExistingFlowIds: ["flow_export"],
      selectedEnvironment: "staging",
      goal: "Open onboarding, create a guide, and confirm export evidence loads for human review.",
      agentCount: "1",
    },
    existingFlows: [
      {
        id: "flow_export",
        name: "Export evidence flow",
        site_url: "https://stg.guidde.com",
        goal: "Confirm export evidence loads for human review.",
        auth_hint: null,
        success_hint: null,
        report_template: null,
        agent_count: 1,
        agent_roles: null,
        created_at: "2026-08-01T00:00:00Z",
      },
      {
        id: "flow_onboarding",
        name: "Onboarding flow",
        site_url: "https://stg.guidde.com",
        goal: "Open onboarding and create the first guide.",
        auth_hint: null,
        success_hint: null,
        report_template: null,
        agent_count: 1,
        agent_roles: null,
        created_at: "2026-08-01T00:00:00Z",
      },
    ],
    onStarted: () => undefined,
  },
};

export const SystemScopedFlow: Story = {
  args: {
    activeStepIndex: 2,
    initialState: {
      ...initialRunSetup,
      selectedSystemName: "Marketing website",
      selectedEnvironment: "qa",
      environments: [
        {
          id: "qa",
          systemName: "Marketing website",
          name: "qa",
          initialPrompt: "Run against https://qa.marketing.example.com using QA seeded data.",
        },
      ],
      goal: "Run checkout smoke on the selected System environment.",
    },
    existingFlows: [],
    onStarted: () => undefined,
  },
};
