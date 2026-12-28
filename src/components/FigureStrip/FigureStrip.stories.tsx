import type { Meta, StoryObj } from "@storybook/react-vite";
import { FigureStrip, type FigureSquare } from "./FigureStrip";

const squares = (results: FigureSquare["result"][]): FigureSquare[] =>
  results.map((result) => ({ result }));

const meta = {
  title: "Components/FigureStrip",
  component: FigureStrip,
  parameters: { colorScheme: "light" },
  args: {
    value: "3/5",
    caption: "flows failed",
    tone: "nogo",
    size: "large",
    results: squares(["fail", "fail", "fail", "pass", "pass"]),
  },
} satisfies Meta<typeof FigureStrip>;

export default meta;
type Story = StoryObj<typeof meta>;

// 27 steps with fails at indexes 1, 3, 7 and 14.
const STEPS = squares(
  Array.from({ length: 27 }, (_, index): FigureSquare["result"] =>
    [1, 3, 7, 14].includes(index) ? "fail" : "pass",
  ),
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

// A link square shows the tooltip on hover or focus, and the other squares dim.
export const LinkSquares: Story = {
  args: {
    active: { id: "flow:b", group: "b", kind: "flow" },
    results: [
      {
        result: "fail",
        id: "flow:a",
        group: "a",
        kind: "flow",
        href: "#a",
        label: "a · Failed",
      },
      {
        result: "pass",
        id: "flow:b",
        group: "b",
        kind: "flow",
        href: "#b",
        label: "b · Passed",
      },
    ],
  },
};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};
