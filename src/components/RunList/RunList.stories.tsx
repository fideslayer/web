import { MemoryRouter } from "react-router-dom";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { flows, runs } from "../../stories/sampleData";
import { RunList } from "./RunList";

const meta = {
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  title: "Components/RunList",
  component: RunList,
} satisfies Meta<typeof RunList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ActiveRuns: Story = {
  args: {
    flows,
    runs,
    selected: "run-done",
    showArchived: false,
    onSelect: () => undefined,
    onShowArchivedChange: () => undefined,
    onStart: () => undefined,
  },
};

export const WithArchivedRuns: Story = {
  args: {
    ...ActiveRuns.args,
    showArchived: true,
  },
};

export const Empty: Story = {
  args: {
    ...ActiveRuns.args,
    runs: [],
    selected: null,
  },
};

export const Hebrew: Story = {
  ...ActiveRuns,
  parameters: { locale: "he" },
};
