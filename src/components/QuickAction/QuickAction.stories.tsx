import type { Meta, StoryObj } from "@storybook/react-vite";
import { QuickAction } from "./QuickAction";

const meta = {
  title: "Components/QuickAction",
  component: QuickAction,
  parameters: { colorScheme: "light" },
  args: {
    title: "Copy prompt",
    subtitle: "Paste it into your AI agent to run the flows.",
    onClick: () => undefined,
  },
  decorators: [
    (Story) => (
      <div style={{ width: "26.3125rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof QuickAction>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = {};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};

export const Hebrew: Story = {
  args: {
    title: "העתקת הנחיה",
    subtitle: "יש להדביק אותה בסוכן ה-AI כדי להריץ את הזרימות.",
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
