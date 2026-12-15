// Only the detail endpoint exposes this fixture: list/empty-state baselines stay unchanged.
export const savedDiagramFlow = {
  id: "flow-diagram",
  system_id: "demo-system",
  report_ids: ["report-demo"],
  name: "Checkout diagram flow",
  instructions: "Verify checkout, payment, and order confirmation.",
  created_at: "2026-01-01T10:00:00Z",
  mermaid_flowchart: `flowchart TD
    checkout[Open checkout] --> payment[Submit payment]
    payment --> approved{Payment approved?}
    approved -->|Yes| confirmation[Order confirmed]
    approved -->|No| retry[Retry payment]
    retry --> payment`,
};

export const diagramNodeLabels = [
  "Open checkout",
  "Submit payment",
  "Payment approved?",
  "Order confirmed",
  "Retry payment",
];

export async function waitForFlowDiagram(page, state, timeout = 15_000) {
  if (state === "empty") {
    await page
      .getByText("No diagram has been saved for this Flow.", { exact: true })
      .waitFor({ state: "visible", timeout });
    if (await page.locator(".mermaid-flowchart svg").count()) {
      throw new Error("Empty Flow unexpectedly rendered a diagram");
    }
  } else if (state === "saved") {
    // Wait for the real asynchronous Mermaid render, not merely the canvas or heading.
    await page.waitForFunction(
      (labels) => {
        const svg = document.querySelector(
          '[role="img"][aria-label="Flowchart diagram"] svg',
        );
        if (!svg) return false;
        const rect = svg.getBoundingClientRect();
        const style = getComputedStyle(svg);
        const checkout = svg
          .querySelector('[id*="-checkout-"]')
          ?.getBoundingClientRect();
        const payment = svg
          .querySelector('[id*="-payment-"]')
          ?.getBoundingClientRect();
        return (
          checkout &&
          payment &&
          payment.left > checkout.right &&
          rect.width > 0 &&
          rect.height > 0 &&
          style.visibility === "visible" &&
          labels.every((label) =>
            [...svg.querySelectorAll(".nodeLabel, text")].some(
              (text) => text.textContent?.trim() === label,
            ),
          )
        );
      },
      diagramNodeLabels,
      { timeout },
    );
  }
}
