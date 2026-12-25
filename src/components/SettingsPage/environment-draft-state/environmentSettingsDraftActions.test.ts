import type { Dispatch, SetStateAction } from "react";
import { describe, expect, it } from "vitest";
import {
  useEnvironmentSettingsDraftActions,
  type EnvironmentSettingsState,
} from "./environmentSettingsDraftActions";

type Updater = (current: EnvironmentSettingsState) => EnvironmentSettingsState;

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
  const errors: string[] = [];
  const updaters: Updater[] = [];
  // Records each updater and does not run it, as React does later: the caller returns first.
  const setState: Dispatch<SetStateAction<EnvironmentSettingsState>> = (
    update,
  ) => {
    if (typeof update === "function") updaters.push(update);
  };
  const actions = useEnvironmentSettingsDraftActions({
    setError: () => undefined,
    setSaved: () => undefined,
    setState,
  });
  const setCreateError = (value: string) => {
    errors.push(value);
  };
  return { actions, errors, setCreateError, updaters };
}

function firstUpdater(updaters: Updater[]): Updater {
  const [update] = updaters;
  if (!update) throw new Error("no state update was queued");
  return update;
}

describe("addEnvironment", () => {
  it("reports success synchronously even when the state update is deferred", () => {
    const { actions, errors, setCreateError, updaters } = setup();

    const added = actions.addEnvironment(
      undefined,
      "Production",
      "run production",
      setCreateError,
      snapshot,
    );

    expect(added).toBe(true);
    expect(updaters).toHaveLength(1);
    expect(errors).toEqual([]);
  });

  it("appends the new environment with a unique id when the update runs", () => {
    const { actions, setCreateError, updaters } = setup();

    actions.addEnvironment(
      undefined,
      "Production",
      "run production",
      setCreateError,
      snapshot,
    );
    const next = firstUpdater(updaters)(snapshot);

    expect(next.environments.map((environment) => environment.name)).toEqual([
      "Staging",
      "Production",
    ]);
    expect(next.selectedEnvironment).toBe(next.environments[1].id);
    expect(next.environments[1].id).toBe("production");
  });

  it("rejects a duplicate name in the same list without changing state", () => {
    const { actions, errors, setCreateError, updaters } = setup();

    const added = actions.addEnvironment(
      undefined,
      "Staging",
      "another prompt",
      setCreateError,
      snapshot,
    );

    expect(added).toBe(false);
    expect(errors).toEqual(["Environment name Staging already exists."]);
    expect(updaters).toHaveLength(0);
  });

  it("does not add a duplicate when the queued state already has the name", () => {
    const { actions, setCreateError, updaters } = setup();

    const added = actions.addEnvironment(
      undefined,
      "Production",
      "run production",
      setCreateError,
      snapshot,
    );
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
    const next = firstUpdater(updaters)(queued);

    expect(added).toBe(true);
    expect(next).toBe(queued);
    expect(next.environments).toHaveLength(2);
  });
});
