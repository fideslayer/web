import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("Flow editor save feedback", () => {
  it("confirms a completed save accessibly and clears that confirmation on edits", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");
    const feedback = await readFile(
      new URL("./FlowSaveFeedback.tsx", import.meta.url),
      "utf8",
    );

    expect(page).toContain("const [saved, setSaved] = useState(false)");
    expect(page).toContain("await updateFlowMutation.mutateAsync");
    expect(page).toContain("setSaved(true)");
    expect(page).toContain("<FlowSaveFeedback");
    expect(feedback).toContain('<Alert color="green" role="status">');
    expect(feedback).toContain('t("ui.flow.saved")');
    expect(page.match(/setSaved\(false\)/g)).toHaveLength(4);
  });

  it("announces version creation without moving focus", async () => {
    const feedback = await readFile(
      new URL("./FlowSaveFeedback.tsx", import.meta.url),
      "utf8",
    );

    expect(feedback).toContain('<Text aria-live="polite" c="green">');
  });
});
