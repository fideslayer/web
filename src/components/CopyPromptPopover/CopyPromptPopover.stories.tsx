import type { Meta, StoryObj } from "@storybook/react-vite";
import { CopyPromptPopover } from "./CopyPromptPopover";

const meta = {
  title: "Components/CopyPromptPopover",
  component: CopyPromptPopover,
  args: {
    prompt:
      "Open the FidesLayer run run_8f3a21 and check its verdict: https://app.example.com/systems/s1/runs/run_8f3a21",
    runId: "run_8f3a21",
    query: {
      repository: "acme/shop",
      pr: "718",
      sha: "a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f80910",
    },
  },
} satisfies Meta<typeof CopyPromptPopover>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Hebrew: Story = {
  args: {
    query: { repository: "", pr: "", sha: "" },
  },
  parameters: { locale: "he" },
};
