import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { StatusLine } from "./StatusLine";

const meta = {
  title: "Components/StatusLine",
  component: StatusLine,
  parameters: { colorScheme: "light" },
  tags: ["screenshot-allow-blank"],
  args: {
    tone: "error",
    children:
      "access_denied · The login was cancelled at the identity provider.",
  },
} satisfies Meta<typeof StatusLine>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = {};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};

export const Hebrew: Story = {
  args: { children: "access_denied · הכניסה בוטלה אצל ספק הזהות." },
  parameters: { locale: "he" },
};

export const Success: Story = {
  args: { tone: "success", children: "login_complete · Sign-in finished." },
};

// 390 px phone width with a 16 px gutter on each side.
const phoneFrame = (Story: () => ReactNode) => (
  <div style={{ width: "24.375rem", padding: "1rem" }}>
    <Story />
  </div>
);

export const Phone: Story = {
  decorators: [phoneFrame],
};

export const PhoneHebrew: Story = {
  args: { children: "access_denied · הכניסה בוטלה אצל ספק הזהות." },
  decorators: [phoneFrame],
  parameters: { locale: "he" },
};
