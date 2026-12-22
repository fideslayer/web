vi.mock("../browser-telemetry", { spy: true });
import { expect, test, vi } from "vitest";
import { I18nProvider } from "../../i18n";
import { CopilotKit, CopilotChat } from "@copilotkit/react-core/v2";
import { ProductSurface } from "./browser-product-surface-test-fixture";
import { AgentChatView } from "../chat-views/AgentChatView";
import { AgentBrowserObservability } from "../AgentBrowserObservability";
import { clientEnv } from "../../env";
import {
  root,
  container,
  makeAgent,
  requested,
  send,
  finishStream,
  threadId,
  runId,
  messageId,
  secret,
  eventNames,
  receipts,
} from "./browser-observability-test-fixture";
test.each(["user-facing-agent-chat", "agent-assistant-chat"])(
  "real CopilotChat submission observes committed DOM in %s",
  async (surface) => {
    const originalFetch = globalThis.fetch;
    const streamFetch = makeAgent().fetch;
    vi.spyOn(globalThis, "fetch").mockImplementation(async (url, init) => {
      if (!String(url).endsWith("/test-assistant-runtime"))
        return originalFetch(url, init);
      const envelope: unknown = JSON.parse(String(init?.body));
      if (!envelope || typeof envelope !== "object" || !("method" in envelope))
        return new Response(null, { status: 400 });
      if (envelope.method === "info")
        return Response.json({
          version: "1.66.2",
          agents: { default: { description: "" } },
          telemetryDisabled: true,
        });
      if (envelope.method === "agent/connect")
        return new Response("", {
          headers: { "Content-Type": "text/event-stream" },
        });
      if (envelope.method === "agent/run" && "body" in envelope)
        return streamFetch(String(url), {
          ...init,
          body: JSON.stringify(envelope.body),
        });
      return new Response(null, { status: 404 });
    });
    root.render(
      <I18nProvider initialLocale="en">
        <CopilotKit
          runtimeUrl="/test-assistant-runtime"
          threadId={threadId}
          showDevConsole={false}
        >
          <AgentBrowserObservability />
          <ProductSurface surface={surface} />
        </CopilotKit>
      </I18nProvider>,
    );
    await vi.waitFor(() =>
      expect(container.querySelector("textarea")).not.toBeNull(),
    );
    const textarea = container.querySelector("textarea")!;
    Object.getOwnPropertyDescriptor(
      HTMLTextAreaElement.prototype,
      "value",
    )!.set!.call(textarea, secret);
    textarea.dispatchEvent(new Event("input", { bubbles: true }));
    textarea.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        code: "Enter",
        bubbles: true,
      }),
    );
    await vi.waitFor(() => expect(requested).toBeDefined());
    send({ type: "RUN_STARTED", threadId, runId: requested!.runId });
    send({ type: "TEXT_MESSAGE_START", messageId, role: "assistant" });
    send({ type: "TEXT_MESSAGE_CONTENT", messageId, delta: secret });
    await vi.waitFor(() => expect(eventNames()).toContain("dom_received"));
    send({ type: "TEXT_MESSAGE_END", messageId });
    send({ type: "RUN_FINISHED", threadId, runId: requested!.runId });
    finishStream();
    await vi.waitFor(() => expect(eventNames()).toContain("completed"));
    expect(eventNames()).toEqual(
      expect.arrayContaining([
        "submitted",
        "started",
        "first_content",
        "dom_received",
        "completed",
      ]),
    );
    expect(eventNames().indexOf("dom_received")).toBeGreaterThan(
      eventNames().indexOf("first_content"),
    );
    expect(JSON.stringify(receipts.mock.calls)).not.toContain(secret);
    expect(
      receipts.mock.calls.find(([event]) => event === "completed")?.[1].runId,
    ).toBe(requested!.runId);
  },
);

test("disabled telemetry leaves CopilotChat usable without subscriptions", async () => {
  clientEnv.VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT = undefined;
  const agent = makeAgent();
  root.render(
    <I18nProvider initialLocale="en">
      <CopilotKit
        agents__unsafe_dev_only={{ default: agent }}
        showDevConsole={false}
      >
        <AgentBrowserObservability />
        <CopilotChat
          chatView={AgentChatView}
          agentId="default"
          attachments={{ enabled: false }}
        />
      </CopilotKit>
    </I18nProvider>,
  );
  await vi.waitFor(() =>
    expect(container.querySelector("textarea")).not.toBeNull(),
  );
  const running = agent.runAgent({ runId });
  await vi.waitFor(() => expect(requested).toBeDefined());
  send({ type: "RUN_STARTED", threadId, runId });
  send({ type: "RUN_FINISHED", threadId, runId });
  finishStream();
  await running;
  expect(receipts).not.toHaveBeenCalled();
});
