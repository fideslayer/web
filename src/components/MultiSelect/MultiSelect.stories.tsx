import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { MultiSelect } from "./MultiSelect";

function StatefulMultiSelect({
  data,
  label,
}: {
  data: string[];
  label: string;
}) {
  const [value, setValue] = useState(data.slice(1, 3));
  return (
    <MultiSelect data={data} label={label} onChange={setValue} value={value} />
  );
}

const meta = {
  title: "Components/MultiSelect",
  component: MultiSelect,
  parameters: { colorScheme: "light" },
  args: {
    data: ["All workspaces", "Acme", "Beta", "Gamma"],
    label: "Workspaces",
    onChange: () => undefined,
    value: [],
  },
  render: (args) => <StatefulMultiSelect data={args.data} label={args.label} />,
  decorators: [
    (Story) => (
      <div style={{ minHeight: "16rem", width: "20rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MultiSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Closed: Story = {};

export const Open: Story = {
  play: async ({ canvasElement }) => {
    canvasElement.querySelector<HTMLInputElement>("input")?.click();
  },
};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};

export const Hebrew: Story = {
  args: {
    data: ["כל סביבות העבודה", "אקמה", "בטא", "גמא"],
    label: "סביבות עבודה",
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
