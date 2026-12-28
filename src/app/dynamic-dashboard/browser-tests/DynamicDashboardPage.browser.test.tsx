import { HttpAgent } from "@ag-ui/client";
import { CopilotKit } from "@copilotkit/react-core/v2";
import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../i18n";
import { DynamicDashboardPage } from "../DynamicDashboardPage";

const state = vi.hoisted(() => ({ available: false, dispatch: vi.fn() }));
vi.mock("../../hooks", () => ({
  useAppSelector: (selector: { name: string }) =>
    selector.name === "selectAgentRuntimeAvailable"
      ? state.available
      : "network-error",
  useAppDispatch: () => state.dispatch,
}));
// This page test has no workspace/query providers; context has its own suite.
vi.mock("../selected-system/use-selected-system-context", () => ({
  useSelectedSystemContext: () => {},
}));
vi.mock("../selected-system/use-selected-system", async (original) => ({
  ...(await original<object>()),
  useSelectedSystem: () => ({
    workspaceId: null,
    systems: [],
    selected: null,
    query: { isSuccess: true, isError: false, refetch: vi.fn() },
  }),
}));
vi.mock("../../../components/UserFacingAgent/UserFacingAgent", () => ({
  UserFacingAgent: () => <div data-testid="runtime-agent" />,
}));
let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;
function renderPage() {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <CopilotKit
          agents__unsafe_dev_only={{
            default: new HttpAgent({ url: "https://agent.test/run" }),
          }}
          enableInspector={false}
        >
          <DynamicDashboardPage />
        </CopilotKit>
      </I18nProvider>
    </MantineProvider>,
  );
}
afterEach(() => {
  root?.unmount();
  container?.remove();
  state.available = false;
  vi.clearAllMocks();
});

// The user-facing agent is disabled by flag, so the dashboard shows no agent pane
// and no unavailable panel, even when the runtime reports available.
test("dashboard renders without the agent pane while the agent is disabled", async () => {
  state.available = true;
  renderPage();
  await expect
    .element(page.getByLabelText("Dynamic dashboard", { exact: true }))
    .toBeInTheDocument();
  expect(
    document.querySelectorAll('[data-testid="runtime-agent"]'),
  ).toHaveLength(0);
  expect(
    document.querySelectorAll('button[aria-label="Reconnect assistant"]'),
  ).toHaveLength(0);
});
