import type { Meta, StoryObj } from "@storybook/react-vite";
import { FactRow } from "./FactRow";

const meta = {
  title: "Components/FactRow",
  component: FactRow,
  parameters: { colorScheme: "light" },
  tags: ["screenshot-allow-blank"],
  args: {
    label: "App",
    value: "Claude Code",
    note: "Name given by the app. FidesLayer cannot check it.",
  },
} satisfies Meta<typeof FactRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = {};

export const WithoutNote: Story = {
  args: { note: undefined },
};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};

export const Hebrew: Story = {
  args: {
    label: "אפליקציה",
    note: "השם נמסר על ידי האפליקציה. FidesLayer לא יכולה לבדוק אותו.",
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
