import type { Meta, StoryObj } from "@storybook/react-vite";
import { MetaRow } from "./MetaRow";

const meta = {
  title: "Components/MetaRow",
  component: MetaRow,
  parameters: { colorScheme: "light" },
  tags: ["screenshot-allow-blank"],
  args: { label: "Started by", children: "Dana K." },
  decorators: [
    (Story) => (
      <div style={{ width: "40rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MetaRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = {};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};

export const Hebrew: Story = {
  args: { label: "הופעל על ידי", children: "דנה כ." },
  parameters: { locale: "he" },
  decorators: [
    (Story) => (
      <div dir="rtl">
        <Story />
      </div>
    ),
  ],
};
