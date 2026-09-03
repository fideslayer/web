import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import type { ComponentProps } from "react";
import { FlowReportSelector } from "./FlowReportSelector";

const reports = [
  {
    id: "report-checkout",
    system_id: "storefront",
    name: "Checkout readiness",
    description: "Confirm payment and receipt evidence.",
    template: { blocks: [] },
    created_at: "2026-08-20T09:00:00Z",
    updated_at: "2026-08-20T09:00:00Z",
  },
  {
    id: "report-accessibility",
    system_id: "storefront",
    name: "Accessibility checks",
    description: "Check the checkout experience for accessibility regressions.",
    template: { blocks: [] },
    created_at: "2026-08-20T09:00:00Z",
    updated_at: "2026-08-20T09:00:00Z",
  },
];

const meta = {
  title: "Components/FlowReportSelector",
  component: FlowReportSelector,
} satisfies Meta<typeof FlowReportSelector>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SelectedReports: Story = {
  render: (args) => <StatefulFlowReportSelector {...args} />,
  args: {
    reports,
    reportIds: ["report-checkout"],
    onChange: () => undefined,
  },
};

export const NoReports: Story = {
  args: { reports: [], reportIds: [], onChange: () => undefined },
};

export const ReportsUnavailable: Story = {
  args: {
    reports: [],
    reportIds: ["report-checkout"],
    isUnavailable: true,
    onChange: () => undefined,
    onRetry: () => undefined,
  },
};

function StatefulFlowReportSelector(
  props: ComponentProps<typeof FlowReportSelector>,
) {
  const [reportIds, setReportIds] = useState(props.reportIds);
  return (
    <FlowReportSelector
      {...props}
      reportIds={reportIds}
      onChange={setReportIds}
    />
  );
}
