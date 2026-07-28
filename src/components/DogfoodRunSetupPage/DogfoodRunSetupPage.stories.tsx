import type { Meta, StoryObj } from "@storybook/react-vite";
import { DogfoodRunSetupPage } from "./DogfoodRunSetupPage";

const meta = {
  title: "Components/DogfoodRunSetupPage",
  component: DogfoodRunSetupPage,
} satisfies Meta<typeof DogfoodRunSetupPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    onStarted: () => undefined,
  },
};
