import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import "../../app/onboarding/onboarding.css";
import { HomeCallout } from "./HomeCallout";
import { ButtonLink } from "../ButtonLink/ButtonLink";
import { MemoryRouter } from "react-router-dom";

const meta = {
  title: "Components/HomeCallout",
  component: HomeCallout,
  parameters: { colorScheme: "light" },
  // A light card on paper has little ink, so it falls under the blank-capture floor; StatusLine opts out the same way.
  tags: ["screenshot-allow-blank"],
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  args: {
    eyebrow: "First steps",
    title: "How do you want to set up FidesLayer?",
    description: "Configure your first System yourself.",
    action: <ButtonLink href="#">Get started</ButtonLink>,
  },
} satisfies Meta<typeof HomeCallout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = {};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};

// The preview wraps stories in English; this decorator switches the text to Hebrew, right to left.
const hebrew = (Story: () => ReactNode) => (
  <div dir="rtl">
    <Story />
  </div>
);

export const Hebrew: Story = {
  args: {
    eyebrow: "צעדים ראשונים",
    title: "איך תרצה/י להגדיר את FidesLayer?",
    description: "אפשר להגדיר את המערכת הראשונה באופן ידני.",
    action: <ButtonLink href="#">מתחילים</ButtonLink>,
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
