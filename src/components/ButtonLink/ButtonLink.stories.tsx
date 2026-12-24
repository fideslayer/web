import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router-dom";
import { ButtonLink } from "./ButtonLink";

const meta = {
  title: "Components/ButtonLink",
  component: ButtonLink,
  parameters: { colorScheme: "light" },
  args: { href: "/", children: "Review flows" },
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof ButtonLink>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = {};

export const Dark: Story = { parameters: { colorScheme: "dark" } };

export const LongLabelHebrew: Story = {
  render: (properties) => (
    <div dir="rtl" style={{ maxWidth: "12rem" }}>
      <ButtonLink {...properties}>
        לתהליך האחרון: בדיקת תשלום מקצה לקצה
      </ButtonLink>
    </div>
  ),
};
