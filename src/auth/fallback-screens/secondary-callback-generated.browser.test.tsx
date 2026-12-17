import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { restoreAuthRedirectPath } from "../auth-redirect";
import {
  CallbackFixture,
  observed,
  returnTo,
  seedApiSession,
} from "./secondary-callback-fixture";

vi.mock("../auth-redirect", () => ({ restoreAuthRedirectPath: vi.fn() }));
let root: ReturnType<typeof createRoot> | undefined;
const originalUrl = location.href;
const container = document.createElement("div");
afterEach(() => {
  root?.unmount();
  container.remove();
  sessionStorage.clear();
  localStorage.clear();
  history.replaceState(null, "", originalUrl);
  vi.restoreAllMocks();
});

test("recovers denial of an SDK-generated secondary authorization transaction", async () => {
  history.replaceState(null, "", "/");
  seedApiSession();
  document.body.append(container);
  root = createRoot(container);
  root.render(<CallbackFixture />);
  await vi.waitFor(() => expect(observed.isAuthenticated).toBe(true));
  let authorizeUrl = "";
  await observed.loginWithRedirect({
    appState: { returnTo, assistantAuthorization: true },
    authorizationParams: { audience: "mcp-regression" },
    openUrl: (url) => {
      authorizeUrl = url;
    },
  });
  const state = new URL(authorizeUrl).searchParams.get("state");
  expect(state).toBeTruthy();
  root.unmount();
  history.replaceState(
    null,
    "",
    `?error=access_denied&state=${encodeURIComponent(state ?? "")}`,
  );
  root = createRoot(container);
  root.render(<CallbackFixture />);
  await vi.waitFor(() =>
    expect(restoreAuthRedirectPath).toHaveBeenCalledExactlyOnceWith({
      returnTo,
      assistantAuthorization: true,
    }),
  );
});
