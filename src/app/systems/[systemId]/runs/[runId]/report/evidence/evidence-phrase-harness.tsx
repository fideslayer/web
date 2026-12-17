import type { ReactNode } from "react";
import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { vi } from "vitest";
import type { AgentSummarySpan } from "../../../../../../../apiTypes";
import { I18nProvider } from "../../../../../../../i18n";
import { EvidencePhrase } from "./EvidencePhrase";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

/** Unmounts the rendered tree and removes its container. Call from afterEach. */
export function unmountHarness() {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
}

export const span: AgentSummarySpan = {
  text: "Intro banner hidden",
  flow_id: "onboarding",
  evidence: [
    { kind: "step", step_key: "03" },
    { kind: "log", artifact_id: "log_1", start_line: 1, end_line: 2 },
  ],
};

/** Mounts a node inside the providers the evidence components need. */
export function mount(node: ReactNode) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">{node}</I18nProvider>
    </MantineProvider>,
  );
}

export function renderPhrase() {
  mount(
    <EvidencePhrase
      failed={false}
      flowName="Onboarding"
      logs={["first line", "second line"]}
      manifest={[]}
      runId="run_1"
      span={span}
      systemId="payments"
    />,
  );
}

/** Waits for React to paint the phrase button. */
export function findPhrase() {
  return vi.waitFor(() => {
    const phrase =
      document.querySelector<HTMLButtonElement>(".evidence-phrase");
    if (!phrase) throw new Error("phrase button is not rendered yet");
    return phrase;
  });
}
