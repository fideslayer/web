import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import { DynamicDashboardPage } from "./DynamicDashboardPage";

const state = vi.hoisted(
  (): {
    selectedId: string | null;
    workspaceId: string | null;
    isError: boolean;
    dispatch: ReturnType<typeof vi.fn>;
    refetch: ReturnType<typeof vi.fn>;
  } => ({
    selectedId: null,
    workspaceId: "workspace-a",
    isError: false,
    dispatch: vi.fn(),
    refetch: vi.fn(),
  }),
);
vi.mock("../../auth/workspace-context", () => ({
  useWorkspaceContext: () => ({ selectedWorkspaceId: state.workspaceId }),
}));
vi.mock("../hooks", () => ({
  useAppSelector: () => state.selectedId,
  useAppDispatch: () => state.dispatch,
}));
vi.mock("../queries/workspaceData", () => ({
  useSystemsQuery: () => ({
    data: [{ id: "system-a", name: "System A" }],
    isPending: false,
    isError: state.isError,
    refetch: state.refetch,
  }),
}));
vi.mock("./DynamicSystemCards", () => ({
  DynamicSystemCards: ({
    systemId,
    workspaceId,
  }: {
    systemId: string;
    workspaceId: string;
  }) => <p data-testid="live-card-context">{`${workspaceId}/${systemId}`}</p>,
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
        <DynamicDashboardPage />
      </I18nProvider>
    </MantineProvider>,
  );
}
afterEach(() => {
  root?.unmount();
  container?.remove();
  state.selectedId = null;
  state.workspaceId = "workspace-a";
  state.isError = false;
  vi.clearAllMocks();
});

test("requires an explicit System selection and dispatches the real selection", async () => {
  renderPage();
  await expect
    .element(
      page.getByText(
        "Select a workspace and a System to view live readiness cards.",
      ),
    )
    .toBeVisible();
  await expect
    .element(page.getByTestId("live-card-context"))
    .not.toBeInTheDocument();
  await page
    .getByRole("combobox", { name: "Select a System" })
    .selectOptions("system-a");
  expect(state.dispatch).toHaveBeenCalledWith({
    type: "systemNavigation/selectSystem",
    payload: "system-a",
  });
});

test("passes only the selected workspace's actual System to live cards", async () => {
  state.selectedId = "system-a";
  renderPage();
  await expect
    .element(page.getByTestId("live-card-context"))
    .toHaveTextContent("workspace-a/system-a");
});

test("does not display a System from a stale selection", async () => {
  state.selectedId = "other-workspace-system";
  renderPage();
  await expect
    .element(
      page.getByText(
        "Select a workspace and a System to view live readiness cards.",
      ),
    )
    .toBeVisible();
  await expect
    .element(page.getByTestId("live-card-context"))
    .not.toBeInTheDocument();
});

test("does not mount cards without workspace context", async () => {
  state.selectedId = "system-a";
  state.workspaceId = null;
  renderPage();
  await expect
    .element(page.getByRole("combobox", { name: "Select a System" }))
    .toBeDisabled();
  await expect
    .element(page.getByTestId("live-card-context"))
    .not.toBeInTheDocument();
});

test("rejects stale selections outside the active workspace and exposes retry", async () => {
  state.selectedId = "other-workspace-system";
  state.isError = true;
  renderPage();
  await expect.element(page.getByRole("alert")).toBeVisible();
  await expect
    .element(page.getByTestId("live-card-context"))
    .not.toBeInTheDocument();
  await page.getByRole("button", { name: "Try again" }).click();
  expect(state.refetch).toHaveBeenCalledOnce();
});
