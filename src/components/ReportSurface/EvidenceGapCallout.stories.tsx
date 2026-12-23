import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { I18nProvider } from "../../i18n";
import "./report-result.css";
import type { ReadinessEntry } from "./sections/ReportSections";
import { EvidenceGapCallout } from "./decision-panels/EvidenceGapCallout";

const items: ReadinessEntry[] = [
  {
    key: "login-flow",
    label: "Login flow passes",
    status: "missing",
    requirement: "required",
    reason: "No run covers the login flow yet.",
    url: null,
  },
  {
    key: "screenshots",
    label: "Screenshots of the change",
    status: "blocked",
    requirement: "required",
    reason: null,
    url: null,
  },
];

const meta = {
  title: "Components/EvidenceGapCallout",
  component: EvidenceGapCallout,
  parameters: { colorScheme: "light" },
  // A light card on paper has little ink, so it falls under the blank-capture floor; StatusLine opts out the same way.
  tags: ["screenshot-allow-blank"],
  args: { items },
} satisfies Meta<typeof EvidenceGapCallout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = {};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};

// The preview wraps stories in English; this decorator switches the text to Hebrew, right to left.
const hebrew = (Story: () => ReactNode) => (
  <I18nProvider initialLocale="he">
    <div dir="rtl">
      <Story />
    </div>
  </I18nProvider>
);

export const Hebrew: Story = {
  args: {
    items: [
      {
        key: "login-flow",
        label: "זרימת הכניסה עוברת",
        status: "missing",
        requirement: "required",
        reason: "אין עדיין ריצה שמכסה את זרימת הכניסה.",
        url: null,
      },
      {
        key: "screenshots",
        label: "צילומי מסך של השינוי",
        status: "blocked",
        requirement: "required",
        reason: null,
        url: null,
      },
    ],
  },
  decorators: [hebrew],
};

// 390 px phone width with a 16 px gutter on each side.
const phoneFrame = (Story: () => ReactNode) => (
  <div style={{ maxWidth: "24.375rem", padding: "1rem", width: "100%" }}>
    <Story />
  </div>
);

export const Phone: Story = {
  decorators: [phoneFrame],
};
