import { MemoryRouter } from "react-router-dom";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { I18nProvider } from "../../i18n";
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

// The preview wraps stories in English; this decorator switches the labels to Hebrew, right to left.
export const WithArchivedRunsHebrew: Story = {
  args: WithArchivedRuns.args,
  decorators: [
    (Story) => (
      <I18nProvider initialLocale="he">
        <div dir="rtl">
          <Story />
        </div>
      </I18nProvider>
    ),
  ],
};
