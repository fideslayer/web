import type { Meta, StoryObj } from "@storybook/react-vite";
import { Disclosure } from "./Disclosure";

const meta = {
  title: "Components/Disclosure",
  component: Disclosure,
  parameters: { colorScheme: "light" },
  tags: ["screenshot-allow-blank"],
  args: {
    title: "Why do sessions expire?",
    children: (
      <>
        <p>
          A FidesLayer session can approve releases and see test evidence. A
          short session limits the damage if a device is lost or shared.
        </p>
        <p>FidesLayer signs you out after 30 days in total.</p>
      </>
    ),
  },
} satisfies Meta<typeof Disclosure>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Collapsed: Story = {};

export const Expanded: Story = {
  play: async ({ canvasElement }) => {
    canvasElement
      .querySelector<HTMLButtonElement>(".disclosure-trigger")
      ?.click();
  },
};

export const Dark: Story = {
  ...Expanded,
  parameters: { colorScheme: "dark" },
};

export const Hebrew: Story = {
  ...Expanded,
  args: {
    title: "למה סשנים פגים?",
    children: <p>סשן של FidesLayer יכול לאשר גרסאות ולהציג ראיות בדיקה.</p>,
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
