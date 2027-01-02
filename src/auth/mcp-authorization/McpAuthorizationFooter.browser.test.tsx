import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { I18nProvider } from "../../i18n";
import { McpAuthorizationFooter } from "../../components/McpAuthorizationPage/McpAuthorizationFooter";
import { gatewayOrigin } from "./mcp-authorization-request";

vi.mock("./mcp-authorization-request", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./mcp-authorization-request")>()),
  gatewayOrigin: vi.fn(() => "https://mcp.example"),
  sendDecision: vi.fn(() => true),
}));

const request = {
  approval: "approval-token",
  redirectUri: "http://localhost:51234/callback",
  clientName: null,
};

let container: HTMLDivElement;
let root: ReturnType<typeof createRoot>;

beforeEach(() => {
  vi.mocked(gatewayOrigin).mockReturnValue("https://mcp.example");
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

function render() {
  act(() => {
    root.render(
      <I18nProvider>
        <McpAuthorizationFooter preset="same_as_you" request={request} />
      </I18nProvider>,
    );
  });
}

function button(selector: string) {
  return container.querySelector<HTMLButtonElement>(selector);
}

test("deny and allow are enabled when a gateway origin is configured", () => {
  render();

  expect(button(".mcp-authorization-deny")?.disabled).toBe(false);
  expect(button(".mcp-authorization-allow")?.disabled).toBe(false);
});

test("deny and allow are disabled when no gateway origin is configured", () => {
  vi.mocked(gatewayOrigin).mockReturnValue(null);
  render();

  expect(button(".mcp-authorization-deny")?.disabled).toBe(true);
  expect(button(".mcp-authorization-allow")?.disabled).toBe(true);
});
