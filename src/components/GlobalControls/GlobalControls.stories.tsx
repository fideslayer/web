import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";

const meta = {
  title: "Styles/GlobalControls",
  parameters: { colorScheme: "light" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

// The global link, card and empty-state rules from styles.part-1.css and styles.part-2.css, with no page stylesheet.
function GlobalControls({ labels }: { labels: string[] }) {
  return (
    <div
      style={{
        display: "grid",
        gap: "var(--fl-layout-space-4)",
        maxWidth: "24rem",
        padding: "var(--fl-layout-space-4)",
      }}
    >
      <a className="new-flow-link" href="#new">
        {labels[0]}
      </a>
      <a className="settings-link" href="#settings">
        {labels[1]}
      </a>
      <a className="system-card-link" href="#system">
        <strong>{labels[2]}</strong>
        <span>{labels[3]}</span>
      </a>
      <div className="empty-state-card">
        <h3>{labels[4]}</h3>
        <p>{labels[5]}</p>
      </div>
    </div>
  );
}

const english = [
  "New flow",
  "Settings",
  "Customer portal",
  "2 flows",
  "No systems yet",
  "Create a system to start.",
];

const hebrew = [
  "תהליך חדש",
  "הגדרות",
  "פורטל לקוחות",
  "2 תהליכים",
  "אין מערכות עדיין",
  "צרו מערכת כדי להתחיל.",
];

// The preview wraps stories in English; this decorator switches the layout to right to left.
const rtl = (Story: () => ReactNode) => (
  <div dir="rtl">
    <Story />
  </div>
);

export const Default: Story = {
  render: () => <GlobalControls labels={english} />,
};

export const Dark: Story = {
  ...Default,
  parameters: { colorScheme: "dark" },
};

export const Hebrew: Story = {
  render: () => <GlobalControls labels={hebrew} />,
  decorators: [rtl],
};
