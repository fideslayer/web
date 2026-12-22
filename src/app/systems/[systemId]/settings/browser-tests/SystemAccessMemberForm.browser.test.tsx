import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { I18nProvider } from "../../../../../i18n";
import { SystemAccessMemberForm } from "../SystemAccessMemberForm";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
});

test("submits a new System member from the user ID field with Enter", async () => {
  const onAdd = vi.fn();
  renderForm({ onAdd });

  const userId = page.getByRole("textbox", { name: "Teammate user ID" });
  await userEvent.click(userId);
  await userEvent.keyboard("{Enter}");

  await vi.waitFor(() => {
    expect(onAdd).toHaveBeenCalledOnce();
  });
});

test("keeps member submission unavailable while the access update is pending", async () => {
  renderForm({ isSaving: true });

  await expect
    .element(page.getByRole("button", { name: "Add teammate" }))
    .toBeDisabled();
});

function renderForm({
  isSaving = false,
  onAdd = vi.fn(),
}: {
  isSaving?: boolean;
  onAdd?: () => void;
} = {}) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <SystemAccessMemberForm
          isSaving={isSaving}
          onAdd={onAdd}
          onRoleChange={vi.fn()}
          onUserIdChange={vi.fn()}
          role="viewer"
          roleOptions={[{ label: "Viewer", value: "viewer" }]}
          userId="user-123"
        />
      </I18nProvider>
    </MantineProvider>,
  );
}
