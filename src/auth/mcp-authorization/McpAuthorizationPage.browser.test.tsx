import { MantineProvider } from "@mantine/core";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { I18nProvider } from "../../i18n";
import {
  McpAuthorizationPage,
  type WorkspaceStatus,
} from "../../components/McpAuthorizationPage/McpAuthorizationPage";
import { McpRequestExpired } from "../../components/McpAuthorizationPage/McpAuthorizationStates";
import { gatewayOrigin, sendDecision } from "./mcp-authorization-request";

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
  requestExpired?: boolean;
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

test("shows the request expired page with a way back to FidesLayer", () => {
  act(() => {
    root.render(
      <I18nProvider>
        <McpRequestExpired />
      </I18nProvider>,
    );
  });

  expect(container.querySelector("h1")?.textContent).toBe(
    "This request expired",
  );
  expect(container.querySelector("a")?.getAttribute("href")).toBe("/");
});

test("shows the expired page for the gateway marker and keeps the invalid page without it", () => {
  render({ request: null, requestExpired: true, workspaces: "ready" });
  expect(container.querySelector("h1")?.textContent).toBe(
    "This request expired",
  );

  render({ request: null, workspaces: "ready" });
  expect(container.querySelector("h1")?.textContent).toBe(
    "This request cannot be approved",
  );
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

test("defaults to Same as you and sends the chosen preset with approve", () => {
  render({ request, workspaces: "ready" });
  const [limited, sameAsYou] = container.querySelectorAll<HTMLButtonElement>(
    ".mcp-authorization-preset",
  );

  expect(sameAsYou?.getAttribute("aria-pressed")).toBe("true");
  act(() => limited?.click());
  expect(limited?.getAttribute("aria-pressed")).toBe("true");
  act(() => button(".mcp-authorization-allow")?.click());

  expect(sendDecision).toHaveBeenCalledWith(request, "approve", "limited");
});

test("deny sends the decision without approval", () => {
  render({ request, workspaces: "ready" });

  act(() => button(".mcp-authorization-deny")?.click());

  expect(sendDecision).toHaveBeenCalledWith(request, "deny", "same_as_you");
});

test("deny and allow are disabled when no gateway origin is configured", () => {
  vi.mocked(gatewayOrigin).mockReturnValue(null);
  try {
    render({ request, workspaces: "ready" });

    expect(button(".mcp-authorization-deny")?.disabled).toBe(true);
    expect(button(".mcp-authorization-allow")?.disabled).toBe(true);
  } finally {
    vi.mocked(gatewayOrigin).mockReturnValue("https://mcp.example");
  }
});

test("shows the signed-in email and the workspace systems", () => {
  act(() => {
    root.render(
      <I18nProvider>
        <MantineProvider>
          <McpAuthorizationPage
            email="dana@acme.dev"
            request={request}
            workspaceScopes={[
              { id: "ws-1", name: "Acme", systems: ["Mobile API", "Web app"] },
            ]}
            workspaces="ready"
          />
        </MantineProvider>
      </I18nProvider>,
    );
  });

  expect(container.textContent).toContain("dana@acme.dev");
  expect(container.textContent).toContain("ACME · SYSTEMS");
});
