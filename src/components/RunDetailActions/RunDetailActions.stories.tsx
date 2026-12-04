import type { Meta, StoryObj } from "@storybook/react-vite";
import { runs } from "../../stories/sampleData";
import { ExecutionActions } from "./ExecutionActions";
import { DeleteRunButton } from "./DeleteRunButton";
import { HumanReview, StopRunButton, StopRunFailure } from "./RunDetailActions";

const meta = {
  title: "Components/RunDetailActions",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ExecutionActionsReady: Story = {
  render: () => (
    <ExecutionActions
      run={{ ...runs[0], id: "run-ready", status: "ready" }}
      onChanged={() => undefined}
      onError={() => undefined}
    />
  ),
};

export const DeleteRun: Story = {
  render: () => (
    <DeleteRunButton
      run={{ ...runs[0], id: "run-delete", status: "ready" }}
      onDeleted={() => undefined}
    />
  ),
};

export const DeleteRunConfirmation: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Delete run" }));
  },
  render: () => (
    <DeleteRunButton
      run={{ ...runs[0], id: "run-delete-confirmation", status: "ready" }}
      onDeleted={() => undefined}
    />
  ),
};

export const HumanReviewPending: Story = {
  render: () => (
    <HumanReview
      note="Needs QA lead confirmation."
      run={runs[2]}
      setNote={() => undefined}
      onDecide={() => undefined}
    />
  ),
};

export const HumanReviewCompleted: Story = {
  render: () => (
    <HumanReview
      note=""
      run={runs[1]}
      setNote={() => undefined}
      onDecide={() => undefined}
    />
  ),
};

export const StopRunButtonInitializing: Story = {
  render: () => (
    <StopRunButton
      run={{ ...runs[0], id: "run-initializing", status: "initializing" }}
      onChanged={() => undefined}
    />
  ),
};

export const StopRunButtonRunning: Story = {
  render: () => <StopRunButton run={runs[0]} onChanged={() => undefined} />,
};

export const StopRunButtonStopping: Story = {
  loaders: [
    () => {
      globalThis.fetch = () => new Promise<Response>(() => {});
      return {};
    },
  ],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByText("Stop run", { selector: "button" }));
  },
  render: () => <StopRunButton run={runs[0]} onChanged={() => undefined} />,
};

export const StopRunButtonFailed: Story = {
  render: () => (
    <>
      <StopRunButton run={runs[0]} onChanged={() => undefined} />
      <StopRunFailure error="Error: offline" />
    </>
  ),
};
