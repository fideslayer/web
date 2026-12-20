import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import { RegistryUrlSection } from "../../components/SettingsPage/registry-url/RegistryUrlSection";

const saveRegistryUrl = vi.fn(async () => undefined);
vi.mock("../../auth/workspace-context", () => ({
  useWorkspaceContext: () => ({
    selectedWorkspaceId: "ws-a",
    workspaces: [{ id: "ws-a", registry_url: null }],
  }),
}));
vi.mock("../queries/workspaces/useSetRegistryUrlMutation", () => ({
  useSetRegistryUrlMutation: () => ({
    isPending: false,
    mutateAsync: saveRegistryUrl,
  }),
}));

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  saveRegistryUrl.mockClear();
});

function renderSection() {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <RegistryUrlSection />
      </I18nProvider>
    </MantineProvider>,
  );
}

test("saves a valid https registry URL", async () => {
  renderSection();
  const field = page.getByRole("textbox").first();
  await field.fill("https://registry.example.com/");
  await page.getByRole("button", { name: /save/i }).click();

  expect(saveRegistryUrl).toHaveBeenCalledWith({
    workspaceId: "ws-a",
    registryUrl: "https://registry.example.com",
  });
});

test("shows an error and sends nothing for an http URL", async () => {
  renderSection();
  const field = page.getByRole("textbox").first();
  await field.fill("http://registry.example.com");
  await page.getByRole("button", { name: /save/i }).click();

  expect(saveRegistryUrl).not.toHaveBeenCalled();
  await expect
    .element(
      page
        .getByText(
          "Enter an https address, such as https://registry.example.com.",
        )
        .first(),
    )
    .toBeVisible();
});
