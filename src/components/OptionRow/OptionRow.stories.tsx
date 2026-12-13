import type { Meta, StoryObj } from "@storybook/react-vite";
import { OptionRow } from "./OptionRow";

const meta = {
  title: "Components/OptionRow",
  component: OptionRow,
  parameters: { colorScheme: "light" },
  tags: ["screenshot-allow-blank"],
  args: { checked: true, label: "Acme", onChange: () => undefined },
} satisfies Meta<typeof OptionRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Checked: Story = {};

export const Unchecked: Story = {
  args: { checked: false },
};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};

export const Hebrew: Story = {
  args: { label: "אקמה" },
  parameters: { locale: "he" },
  decorators: [
    (Story) => (
      <div dir="rtl">
        <Story />
      </div>
    ),
  ],
};
