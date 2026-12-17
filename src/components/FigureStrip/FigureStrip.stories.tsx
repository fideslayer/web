import type { Meta, StoryObj } from "@storybook/react-vite";
import { FigureStrip, type SquareResult } from "./FigureStrip";

const meta = {
  title: "Components/FigureStrip",
  component: FigureStrip,
  parameters: { colorScheme: "light" },
  args: {
    value: "3/5",
    caption: "flows failed",
    tone: "nogo",
    size: "large",
    results: ["fail", "fail", "fail", "pass", "pass"],
  },
} satisfies Meta<typeof FigureStrip>;

export default meta;
type Story = StoryObj<typeof meta>;

// 27 steps with fails at indexes 1, 3, 7 and 14.
const STEPS: SquareResult[] = Array.from(
  { length: 27 },
  (_, index): SquareResult => ([1, 3, 7, 14].includes(index) ? "fail" : "pass"),
);

export const Flows: Story = {};

export const StepsSmall: Story = {
  args: {
    size: "small",
    value: "4/27",
    caption: "steps failed",
    tone: "nogo",
    results: STEPS,
  },
};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};
