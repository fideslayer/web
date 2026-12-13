import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { I18nProvider } from "../i18n";
import {
  McpAuthorizationPage,
  type WorkspaceStatus,
} from "../components/McpAuthorizationPage/McpAuthorizationPage";
import { sendDecision } from "./mcp-authorization-request";

vi.mock("./mcp-authorization-request", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./mcp-authorization-request")>()),
  gatewayOrigin: () => "https://mcp.example",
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
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.clearAllMocks();
});

function render(props: {
  request: typeof request | null;
  workspaces: WorkspaceStatus;
}) {
  act(() => {
    root.render(
      <I18nProvider>
        <McpAuthorizationPage {...props} />
      </I18nProvider>,
    );
  });
}

function button(selector: string) {
  return container.querySelector<HTMLButtonElement>(selector);
}

test("shows the invalid request page without an approval token", () => {
  render({ request: null, workspaces: "ready" });

  expect(button(".mcp-authorization-allow")).toBeNull();
  expect(container.querySelector("h1")).not.toBeNull();
});

test("shows the no-workspace page instead of the approval", () => {
  render({ request, workspaces: "none" });

  expect(button(".mcp-authorization-allow")).toBeNull();
  expect(container.querySelector("h1")).not.toBeNull();
});

test("shows a retry control when the workspace list fails", () => {
  render({ request, workspaces: "error" });

  expect(button(".mcp-authorization-link")).not.toBeNull();
  expect(button(".mcp-authorization-allow")).toBeNull();
});

test("defaults to Limited and sends the chosen preset with approve", () => {
  render({ request, workspaces: "ready" });
  const limited = button(".mcp-authorization-preset");
  const sameAsYou = container.querySelectorAll<HTMLButtonElement>(
    ".mcp-authorization-preset",
  )[1];

  expect(limited?.getAttribute("aria-pressed")).toBe("true");
  act(() => sameAsYou?.click());
  expect(sameAsYou?.getAttribute("aria-pressed")).toBe("true");
  act(() => button(".mcp-authorization-allow")?.click());

  expect(sendDecision).toHaveBeenCalledWith(request, "approve", "same_as_you");
});

test("deny sends the decision without approval", () => {
  render({ request, workspaces: "ready" });

  act(() => button(".mcp-authorization-deny")?.click());

  expect(sendDecision).toHaveBeenCalledWith(request, "deny", "limited");
});
