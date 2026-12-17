import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router-dom";
import type { FlowReport } from "../../../../../../../apiTypes";
import { flowPageModel, type FlowPageModel } from "./model/flow-page-model";
import { FlowView } from "./FlowView";

const REPORT = {
  flows: [
    {
      flow_id: "login",
      flow_name: "Sign in",
      run_id: "run_login",
      verdict: "passed",
      steps_passed: 2,
      steps_total: 2,
      time_to_failure_ms: null,
      agent_text: "Signed in with the test account on the first try.",
      steps: [
        { key: "open", status: "passed", duration_ms: 800 },
        { key: "submit", status: "passed", duration_ms: 1200 },
      ],
    },
    {
      flow_id: "checkout",
      flow_name: "Checkout",
      run_id: "run_checkout",
      verdict: "failed",
      steps_passed: 1,
      steps_total: 3,
      failed_step_key: "pay",
      time_to_failure_ms: 4300,
      agent_text:
        "The payment step returned an error after the card was accepted.",
      steps: [
        { key: "cart", status: "passed", duration_ms: 900 },
        {
          key: "pay",
          status: "failed",
          duration_ms: 3400,
          evidence: ["https://example.com/evidence/pay.png"],
        },
        { key: "receipt", status: "skipped" },
      ],
    },
    {
      flow_id: "settings",
      flow_name: "Settings",
      run_id: "run_settings",
      verdict: "failed",
      steps_passed: 0,
      steps_total: 1,
      failed_step_key: "save",
      time_to_failure_ms: 1100,
      agent_text: "Settings never saved the new name.",
      steps: [{ key: "save", status: "failed", duration_ms: 1100 }],
    },
  ] satisfies FlowReport[],
  failedFlowIds: ["checkout", "settings"],
  summary: "",
};

function modelFor(flowId: string): FlowPageModel {
  const model = flowPageModel(REPORT, flowId);
  if (!model) throw new Error(`Unknown flow in story: ${flowId}`);
  return model;
}

const meta = {
  title: "Components/FlowView",
  component: FlowView,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  args: {
    systemId: "payments",
    runId: "run_1",
    search: "",
  },
} satisfies Meta<typeof FlowView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Failed: Story = {
  args: {
    result: "failed",
    model: modelFor("checkout"),
  },
};

export const Passed: Story = {
  args: {
    result: "passed",
    model: modelFor("login"),
  },
};

export const LastFailed: Story = {
  args: {
    result: "failed",
    model: modelFor("settings"),
  },
};
