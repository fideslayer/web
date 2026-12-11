import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router-dom";
import { IndexRow } from "./IndexRow";

const meta = {
  title: "Components/IndexRow",
  component: IndexRow,
  parameters: { colorScheme: "light" },
  tags: ["screenshot-allow-blank"],
  args: { href: "/runs", name: "D1 · Checking session", status: "In code" },
  // Storybook aliases next/link to the react-router shim, which needs a router.
  decorators: [
    (Story) => (
      <MemoryRouter>
        <div style={{ width: "50rem" }}>
          <Story />
        </div>
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof IndexRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = {};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};

export const Hebrew: Story = {
  args: { name: "D1 · בדיקת הסשן", status: "בקוד" },
  parameters: { locale: "he" },
  decorators: [
    (Story) => (
      <div dir="rtl">
        <Story />
      </div>
    ),
  ],
};
