import { beforeEach, describe, expect, it, vi } from "vitest";
import { useEnvironmentSettingsPersistence } from "./useEnvironmentSettingsPersistence";

const mocks = vi.hoisted(() => ({
  mutateAsync: vi.fn(),
  reportEnvironmentSaveNotices: vi.fn(),
}));

vi.mock("react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react")>()),
  // Hooks run outside a component here: the state setter is a no-op.
  useState: (initial: unknown) => [initial, vi.fn()],
}));
vi.mock("../../../app/queries/systems", () => ({
  useWriteEnvironmentPromptsMutation: () => ({
    mutateAsync: mocks.mutateAsync,
  }),
}));
vi.mock("../../../telemetry/environmentSaveNotices", () => ({
  reportEnvironmentSaveNotices: mocks.reportEnvironmentSaveNotices,
}));

const state = { selectedEnvironment: "", environments: [] };

function hook() {
  return useEnvironmentSettingsPersistence(
    state,
    vi.fn(),
    vi.fn(),
    vi.fn(),
    "system-1",
  );
}

describe("useEnvironmentSettingsPersistence", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("reports the notice count when a save returns notices", async () => {
    mocks.mutateAsync.mockResolvedValue({
      environments: [],
      notices: ["Shared list kept.", "Second notice."],
    });

    await hook().save();

    expect(mocks.reportEnvironmentSaveNotices).toHaveBeenCalledWith(2);
  });

  it("reports zero notices when a save returns none", async () => {
    mocks.mutateAsync.mockResolvedValue({ environments: [], notices: [] });

    await hook().save();

    expect(mocks.reportEnvironmentSaveNotices).toHaveBeenCalledWith(0);
  });
});
