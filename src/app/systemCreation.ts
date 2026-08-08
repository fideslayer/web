import { registryClient } from "../generated/registry-client";

/** Creates a System through the authenticated Registry owner-bootstrap contract. */
export async function createPersistedSystem(systemId: string) {
  const { error } = await registryClient.POST(
    "/api/v1/systems/{system_id}/owner",
    { params: { path: { system_id: systemId } } },
  );
  if (error) {
    throw new Error(systemCreationError(error));
  }
}

function systemCreationError(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "error" in error &&
    typeof error.error === "string" &&
    error.error.trim()
  ) {
    return error.error;
  }
  return "Unable to create the System.";
}
