import type { Meta, StoryObj } from "@storybook/react-vite";
import { DogfoodRunSetupPage } from "./DogfoodRunSetupPage";
import { initialDogfoodSetup } from "./dogfoodSetup";

const meta = {
  title: "Components/DogfoodRunSetupPage",
  component: DogfoodRunSetupPage,
} satisfies Meta<typeof DogfoodRunSetupPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    initialState: {
      ...initialDogfoodSetup,
      changeRef: "PR #42",
      changeSummary: "Clearer release-confidence run setup and review surface.",
      siteUrl: "https://preview.guidde.com",
      goal: "Open onboarding, create a guide, and confirm export evidence loads for human review.",
      agentCount: "1",
    },
    onStarted: () => undefined,
  },
};
