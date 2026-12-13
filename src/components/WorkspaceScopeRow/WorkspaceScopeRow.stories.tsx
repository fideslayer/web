import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { WorkspaceScopeRow } from "./WorkspaceScopeRow";

function StatefulRow({
  removeLabel,
  systems,
  workspace,
}: {
  removeLabel: string;
  systems: string[];
  workspace: string;
}) {
  const [value, setValue] = useState(systems.slice(0, 2));
  return (
    <WorkspaceScopeRow
      onChange={setValue}
      onRemove={() => undefined}
      removeLabel={removeLabel}
      systems={systems}
      value={value}
      workspace={workspace}
    />
  );
}

const meta = {
  title: "Components/WorkspaceScopeRow",
  component: WorkspaceScopeRow,
  parameters: { colorScheme: "light" },
  args: {
    onChange: () => undefined,
    onRemove: () => undefined,
    removeLabel: "Remove",
    systems: ["Shop web", "Admin API", "Mobile app"],
    value: [],
    workspace: "Acme",
  },
  render: (args) => (
    <StatefulRow
      removeLabel={args.removeLabel}
      systems={args.systems}
      workspace={args.workspace}
    />
  ),
  decorators: [
    (Story) => (
      <div style={{ width: "35rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof WorkspaceScopeRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = {};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};

export const Hebrew: Story = {
  args: {
    removeLabel: "הסרה",
    systems: ["אתר החנות", "API ניהול"],
    workspace: "אקמה",
  },
  parameters: { locale: "he" },
  decorators: [
    (Story) => (
      <div dir="rtl">
        <Story />
      </div>
    ),
  ],
};
