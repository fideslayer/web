import { describe, expect, it, vi } from "vitest";
import {
  useEnvironmentSettingsDraftActions,
  type EnvironmentSettingsState,
} from "./environmentSettingsDraftActions";

const snapshot: EnvironmentSettingsState = {
  selectedEnvironment: "staging",
  environments: [
    {
      id: "staging",
      name: "Staging",
      prompt: "run staging",
      systemId: undefined,
    },
  ],
};

function setup() {
  const setError = vi.fn();
  const setSaved = vi.fn();
  // Mirrors React: the updater is queued and does not run before the caller returns.
  const setState = vi.fn();
  const actions = useEnvironmentSettingsDraftActions({
    setError,
    setSaved,
    setState,
  });
  return { actions, setCreateError: vi.fn(), setState };
}

describe("addEnvironment", () => {
  it("reports success synchronously even when the state update is deferred", () => {
    const { actions, setCreateError, setState } = setup();

    const added = actions.addEnvironment(
      undefined,
      "Production",
      "run production",
      setCreateError,
      snapshot,
    );

    expect(added).toBe(true);
    expect(setState).toHaveBeenCalledTimes(1);
    expect(setCreateError).not.toHaveBeenCalled();
  });

  it("appends the new environment with a unique id when the update runs", () => {
    const { actions, setCreateError, setState } = setup();

    actions.addEnvironment(
      undefined,
      "Production",
      "run production",
      setCreateError,
      snapshot,
    );
    const updater = setState.mock.calls[0][0] as (
      current: EnvironmentSettingsState,
    ) => EnvironmentSettingsState;
    const next = updater(snapshot);

    expect(next.environments.map((environment) => environment.name)).toEqual([
      "Staging",
      "Production",
    ]);
    expect(next.selectedEnvironment).toBe(next.environments[1].id);
    expect(next.environments[1].id).not.toBe("staging");
  });

  it("rejects a duplicate name in the same list without changing state", () => {
    const { actions, setCreateError, setState } = setup();

    const added = actions.addEnvironment(
      undefined,
      "Staging",
      "another prompt",
      setCreateError,
      snapshot,
    );

    expect(added).toBe(false);
    expect(setCreateError).toHaveBeenCalledWith(
      "Environment name Staging already exists.",
    );
    expect(setState).not.toHaveBeenCalled();
  });

  it("does not add a duplicate when the queued state already has the name", () => {
    const { actions, setCreateError, setState } = setup();

    const added = actions.addEnvironment(
      undefined,
      "Production",
      "run production",
      setCreateError,
      snapshot,
    );
    const updater = setState.mock.calls[0][0] as (
      current: EnvironmentSettingsState,
    ) => EnvironmentSettingsState;
    const queued: EnvironmentSettingsState = {
      selectedEnvironment: "production",
      environments: [
        ...snapshot.environments,
        {
          id: "production",
          name: "Production",
          prompt: "earlier",
          systemId: undefined,
        },
      ],
    };
    const next = updater(queued);

    expect(added).toBe(true);
    expect(next).toBe(queued);
    expect(next.environments).toHaveLength(2);
  });
});
