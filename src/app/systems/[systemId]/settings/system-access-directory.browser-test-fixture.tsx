import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { afterEach, vi } from "vitest";
import { page } from "vitest/browser";
import "@mantine/core/styles.css";
import { api } from "../../../../api";
import { I18nProvider } from "../../../../i18n";
import type { SystemMember } from "../../../../systemAccessTypes";
import { SystemAccessSettingsCard } from "./SystemAccessSettingsCard";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;
let client: QueryClient | undefined;

export const members: SystemMember[] = [
  { system_id: "system-alpha", user_id: "auth0|Alpha", role: "viewer" },
  { system_id: "system-alpha", user_id: "auth0|Beta", role: "owner" },
  { system_id: "system-alpha", user_id: "auth0|Gamma", role: "manager" },
];

export function renderSettingsCard() {
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <QueryClientProvider client={client}>
          <SystemAccessSettingsCard systemId="system-alpha" />
        </QueryClientProvider>
      </I18nProvider>
    </MantineProvider>,
  );
}

export async function chooseMemberRole(userId: string, role: string) {
  await page.getByRole("textbox", { name: `Role for ${userId}` }).click();
  await page
    .getByRole("listbox", { name: `Role for ${userId}` })
    .getByRole("option", { name: role, exact: true })
    .click();
}

afterEach(() => {
  root?.unmount();
  container?.remove();
  client?.clear();
  root = undefined;
  container = undefined;
  client = undefined;
  vi.resetAllMocks();
});
