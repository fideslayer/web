import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import {
  createRuntimeFixture,
  renderAgent,
} from "../new-thread.browser-test-fixture";

test.each(["sidebar", "page"])(
  "%s: empty model text with native interrupt shows actionable approval in the production consumer",
  async (surface) => {
    // Sanitized shape of the live incident: model requested a write without text.
    // Only HTTP is scripted; production surfaces, CopilotKit and AG-UI are real.
    const runtime = createRuntimeFixture({
      type: "interrupt",
      interrupts: [
        {
          id: "pending-write",
          reason: "write_approval",
          message: "Review proposed changes",
          metadata: {
            actionRequests: [
              {
                name: "registry__create_flow_after_discovery",
                args: {
                  body: {
                    name: "Fixture flow",
                    capability_token: "[REDACTED]",
                  },
                },
              },
            ],
          },
        },
      ],
    });
    const agent = renderAgent(surface);
    await page
      .getByTestId("copilot-chat-textarea")
      .fill("Propose the fixture change");
    await page.getByTestId("copilot-send-button").click();
    await vi.waitFor(() => expect(runtime.requests).toHaveLength(1));
    runtime.finish();
    for (const name of ["Approve", "Always approve", "Cancel"]) {
      await expect
        .element(page.getByRole("button", { name, exact: true }))
        .toBeVisible();
    }
    expect(agent.pendingInterrupts).toHaveLength(1);
    // Rendering/restoring approval must not submit or execute the pending write.
    expect(runtime.requests).toHaveLength(1);
  },
);
