import type { Meta, StoryObj } from "@storybook/react-vite";
import { ErrorBoundary } from "../../app/error-pages/error-boundary";
// The app loads this sheet in its root layout, not in the Storybook preview.
import "../../error-screens/app-error-boundary.css";

function Broken(): never {
  throw new Error("Storybook fixture render failure");
}

// The child throws, so the real ErrorBoundary fallback renders.
function ErrorBoundaryFixture({ rtl = false }: { rtl?: boolean }) {
  return (
    <div dir={rtl ? "rtl" : "ltr"}>
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>
    </div>
  );
}

const meta = {
  title: "Components/ErrorBoundaryScreen",
  component: ErrorBoundaryFixture,
  parameters: { colorScheme: "light", layout: "fullscreen" },
} satisfies Meta<typeof ErrorBoundaryFixture>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = {};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};

export const Hebrew: Story = {
  args: { rtl: true },
};
