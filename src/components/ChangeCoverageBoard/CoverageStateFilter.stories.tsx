import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { flows } from "../../stories/sampleData";
import {
  deriveCoverageRows,
  type CoverageStateFilter as CoverageStateSelection,
} from "./changeCoverage";
import { CoverageStateFilter } from "./CoverageStateFilter";

const meta = {
  title: "Components/ChangeCoverageBoard/CoverageStateFilter",
  component: CoverageStateFilter,
} satisfies Meta<typeof CoverageStateFilter>;

export default meta;
type Story = StoryObj<typeof meta>;

const rows = deriveCoverageRows(flows, []);

export const Interactive: Story = {
  args: {
    filteredCount: rows.length,
    onStateChange: () => undefined,
    state: "all",
    totalCount: rows.length,
  },
  render: () => <InteractiveCoverageStateFilter />,
};

function InteractiveCoverageStateFilter() {
  const [state, setState] = useState<CoverageStateSelection>("all");
  const filteredCount = state === "all" ? rows.length : 0;

  return (
    <CoverageStateFilter
      filteredCount={filteredCount}
      onStateChange={setState}
      state={state}
      totalCount={rows.length}
    />
  );
}
