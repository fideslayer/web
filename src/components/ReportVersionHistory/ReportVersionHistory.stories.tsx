import type { Meta, StoryObj } from "@storybook/react-vite";
import { ReportVersionHistory } from "../../app/reports/[reportId]/ReportVersionHistory";

const meta = {
  title: "Pages/Reports/ReportVersionHistory",
  component: ReportVersionHistory,
} satisfies Meta<typeof ReportVersionHistory>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Unavailable: Story = {
  args: {
    error: new Error("Registry request failed"),
    isLoading: false,
    onRetry: () => undefined,
    versions: [],
  },
};
