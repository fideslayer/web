import { afterEach, expect, it, vi } from "vitest";
vi.mock("../registry/registry-access", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../registry/registry-access")>()),
  getRegistryAccess: async () => ({ baseUrl: "https://r.example", token: "t" }),
}));
import { openArtifact } from "./artifact-access";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("opens the tab inside the click, then points it at the blob", async () => {
  const tab = { close: vi.fn(), location: { href: "" }, opener: {} };
  const open = vi.fn(() => tab);
  vi.stubGlobal("window", { open });
  vi.stubGlobal(
    "fetch",
    vi.fn(
      async () =>
        new Response("png", { headers: { "Content-Type": "image/png" } }),
    ),
  );
  vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:shot");

  const opened = openArtifact("/artifacts/run/shot.png");
  // The tab exists before any await, so the browser allows the popup.
  expect(open).toHaveBeenCalledTimes(1);
  expect(tab.opener).toBeNull();

  await vi.waitFor(() => expect(tab.location.href).toBe("blob:shot"));
  expect(await opened).toBeNull();
});

it("closes the tab when the artifact cannot be loaded", async () => {
  const tab = { close: vi.fn(), location: { href: "" }, opener: {} };
  vi.stubGlobal("window", { open: vi.fn(() => tab) });
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response("", { status: 404 })),
  );

  const failure = await openArtifact("/artifacts/run/missing.png");

  expect(tab.close).toHaveBeenCalled();
  expect(failure?.reason).toBe("missing");
});

it("closes the tab when the loaded artifact cannot be shown in it", async () => {
  const location = {
    set href(_url: string) {
      throw new Error("navigation refused");
    },
  };
  const tab = { close: vi.fn(), location, opener: {} };
  vi.stubGlobal("window", { open: vi.fn(() => tab) });
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response("png")),
  );
  vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:shot");

  const failure = await openArtifact("/artifacts/run/shot.png");

  expect(tab.close).toHaveBeenCalled();
  expect(failure?.reason).toBe("broken");
});
