import type { EnvironmentPromptDraft } from "../../../components/RunSetupPage/runEnvironment";

const maximumVisibleTargets = 3;

export function systemEnvironmentTargets(
  environments: EnvironmentPromptDraft[],
  systemId: string,
): string[] {
  return [
    ...new Set(
      environments
        .filter(
          (environment) =>
            environment.systemId === systemId &&
            environment.name.trim() &&
            environment.prompt.trim(),
        )
        .map((environment) => environment.name.trim()),
    ),
  ].slice(0, maximumVisibleTargets);
}
