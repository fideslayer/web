import type { Meta, StoryObj } from "@storybook/react-vite";
import { AccessCell } from "./AccessCell";

const meta = {
  title: "Components/AccessCell",
  component: AccessCell,
  parameters: { colorScheme: "light" },
  tags: ["screenshot-allow-blank"],
  args: {
    label: "Run tests on Shop web",
    state: "on",
    onChange: () => undefined,
  },
} satisfies Meta<typeof AccessCell>;

export default meta;
type Story = StoryObj<typeof meta>;

export const On: Story = {};

export const Off: Story = {
  args: { state: "off" },
};

export const Unavailable: Story = {
  args: { label: "Run tests on Shop web: not available", state: "unavailable" },
};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};

export const Hebrew: Story = {
  args: { label: "הרצת בדיקות ב-Shop web" },
  parameters: { locale: "he" },
  decorators: [
    (Story) => (
      <div dir="rtl">
        <Story />
      </div>
    ),
  ],
};
