import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { I18nProvider } from "../../../../../i18n";
import { SystemEnforcementForm } from "../enforcement/SystemEnforcementForm";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
});

test("shows the scope and the current state, then reports the new value when the switch is turned off", async () => {
  const onChange = vi.fn();
  renderForm({ enforced: true, onChange });

  await expect
    .element(
      page.getByText(
        "The toggle applies to each linked repository of this System that has no own setting. When off, FidesLayer approves every pull request check without a run.",
      ),
    )
    .toBeVisible();
  await expect
    .element(
      page.getByText(
        "Current state: on, for linked repositories without their own setting.",
      ),
    )
    .toBeVisible();
  await userEvent.click(
    page.getByRole("switch", { name: "Enforce pull request checks" }),
  );

  await vi.waitFor(() => {
    expect(onChange).toHaveBeenCalledWith(false);
  });
});

test("locks the switch while the change is saving", async () => {
  renderForm({ enforced: false, isSaving: true });

  await expect
    .element(page.getByRole("switch", { name: "Enforce pull request checks" }))
    .toBeDisabled();
});

function renderForm({
  enforced,
  isSaving = false,
  onChange = vi.fn(),
}: {
  enforced: boolean;
  isSaving?: boolean;
  onChange?: (enforced: boolean) => void;
}) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider>
        <SystemEnforcementForm
          enforced={enforced}
          error={null}
          isSaving={isSaving}
          onChange={onChange}
          saved={false}
        />
      </I18nProvider>
    </MantineProvider>,
  );
}
