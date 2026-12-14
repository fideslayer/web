import type { Meta, StoryObj } from "@storybook/react-vite";
import { BigFigure } from "./BigFigure";

const meta = {
  title: "Components/BigFigure",
  component: BigFigure,
  parameters: { colorScheme: "light" },
  args: { value: "12", caption: "flows passed", tone: "go", size: "large" },
} satisfies Meta<typeof BigFigure>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Go: Story = {};

export const NoGoSmall: Story = {
  args: { value: "3", caption: "flows failed", tone: "nogo", size: "small" },
};

export const Neutral: Story = {
  args: { value: "0", caption: "flows run", tone: "neutral" },
};

export const Amber: Story = {
  args: { value: "Off", caption: "System enforcement", tone: "amber" },
};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};

export const Hebrew: Story = {
  args: { caption: "זרימות עברו" },
  parameters: { locale: "he" },
  decorators: [
    (Story) => (
      <div dir="rtl">
        <Story />
      </div>
    ),
  ],
};
