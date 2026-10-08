import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import {
  useWorkspaceContext,
  WorkspaceContextProvider,
} from "../../auth/workspace-context";
import { I18nProvider, useTranslation } from "../../i18n";
import { SystemOverviewDashboard } from "./SystemOverviewDashboard";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

const cards = [
  {
    id: "checkout-id",
    name: "Checkout",
    environmentCount: 1,
    flowCount: 0,
    reportCount: 0,
    runCount: 0,
  },
  {
    id: "portal-id",
    name: "Customer portal",
    environmentCount: 1,
    flowCount: 1,
    reportCount: 1,
    runCount: 0,
  },
  {
    id: "history-id",
    name: "Run history",
    environmentCount: 1,
    flowCount: 1,
    reportCount: 1,
    runCount: 3,
  },
];

export function cleanupDashboard() {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
}

export function renderDashboard() {
  const queryClient = new QueryClient();
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <QueryClientProvider client={queryClient}>
        <I18nProvider initialLocale="en">
          <WorkspaceContextProvider fallbackWorkspaceIds={["one", "two"]}>
            <MemoryRouter>
              <WorkspaceSwitch />
              <SystemOverviewDashboard
                cards={cards}
                onSelectSystem={ignoreSystem}
              />
            </MemoryRouter>
          </WorkspaceContextProvider>
        </I18nProvider>
      </QueryClientProvider>
    </MantineProvider>,
  );
}

function WorkspaceSwitch() {
  const { setSelectedWorkspaceId } = useWorkspaceContext();
  const { t } = useTranslation();
  return (
    <button
      onClick={() => {
        setSelectedWorkspaceId("two");
      }}
      type="button"
    >
      {t("ui.systemsOverview.statusAll")}
    </button>
  );
}

function ignoreSystem(systemId: string): void {
  void systemId;
}
