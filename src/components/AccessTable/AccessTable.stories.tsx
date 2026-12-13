import type { Meta, StoryObj } from "@storybook/react-vite";
import type { AccessCellState } from "../AccessCell/AccessCell";
import { AccessTableHeader } from "./AccessTableHeader";
import { AccessTableRow } from "./AccessTableRow";

const ACTIONS = [
  "See",
  "Run tests",
  "Gate decisions",
  "Edit flows",
  "Edit reports",
  "System settings",
  "Manage access",
  "Delete",
];
const ENVIRONMENTS = ["Staging", "Preview", "Production"];
const STATES: AccessCellState[] = [
  "on",
  "on",
  "on",
  "off",
  "off",
  "unavailable",
  "unavailable",
  "unavailable",
  "on",
  "on",
  "off",
];

function AccessTable({
  actions,
  environments,
  system,
  systemLabel,
}: {
  actions: string[];
  environments: string[];
  system: string;
  systemLabel: string;
}) {
  const cells = [...actions, ...environments].map((label, index) => ({
    key: label,
    label: `${label}: ${system}`,
    state: STATES[index] ?? "off",
  }));
  return (
    <div role="table" style={{ width: "82rem" }}>
      <AccessTableHeader
        actions={actions}
        environments={environments}
        systemLabel={systemLabel}
      />
      <AccessTableRow
        cells={cells}
        onChange={() => undefined}
        system={system}
      />
      <AccessTableRow
        cells={cells}
        note="Only staging"
        onChange={() => undefined}
        system="Admin API"
      />
    </div>
  );
}

const meta = {
  title: "Components/AccessTable",
  component: AccessTable,
  parameters: { colorScheme: "light" },
  args: {
    actions: ACTIONS,
    environments: ENVIRONMENTS,
    system: "Shop web",
    systemLabel: "System",
  },
} satisfies Meta<typeof AccessTable>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = {};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};

export const Hebrew: Story = {
  args: {
    actions: [
      "צפייה",
      "הרצת בדיקות",
      "החלטות שער",
      "עריכת זרימות",
      "עריכת דוחות",
      "הגדרות מערכת",
      "ניהול גישה",
      "מחיקה",
    ],
    environments: ["Staging", "Preview", "Production"],
    systemLabel: "מערכת",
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
