import type { Meta, StoryObj } from "@storybook/react-vite";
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
