import type { Meta, StoryObj } from "@storybook/react-vite";
import { TextLink } from "./TextLink";

const meta = {
  title: "Components/TextLink",
  component: TextLink,
  parameters: { colorScheme: "light" },
  tags: ["screenshot-allow-blank"],
  args: { href: "/settings", children: "System settings" },
} satisfies Meta<typeof TextLink>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = {};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};

export const Hebrew: Story = {
  args: { children: "הגדרות מערכת" },
  parameters: { locale: "he" },
  decorators: [
    (Story) => (
      <div dir="rtl">
        <Story />
      </div>
    ),
  ],
};
