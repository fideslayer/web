import type { DeploymentEnvironment, EnvironmentRef } from "./apiTypes";

export function sameEnvironmentRef(
  left?: EnvironmentRef | null,
  right?: EnvironmentRef | null,
) {
  return (
    left?.system_id?.trim() === right?.system_id?.trim() &&
    left?.key?.trim() === right?.key?.trim()
  );
}

export function environmentRefId(reference?: EnvironmentRef | null) {
  const systemId = reference?.system_id?.trim() ?? "";
  const key = reference?.key?.trim() ?? "";
  return systemId && key ? `${systemId}:${key}` : "";
}

export function environmentKey(reference?: EnvironmentRef | null) {
  return reference?.key?.trim() ?? "";
}

export function environmentSystemId(reference?: EnvironmentRef | null) {
  return reference?.system_id?.trim() ?? "";
}

export function environmentLabel(reference?: EnvironmentRef | null) {
  return environmentKey(reference) || "Unknown environment";
}

export function updateEnvironmentReference(
  environment: DeploymentEnvironment,
  patch: Partial<EnvironmentRef>,
): DeploymentEnvironment {
  return {
    ...environment,
    reference: {
      ...environment.reference,
      ...patch,
    },
  };
}
