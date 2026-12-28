export class RegistrySignedOutError extends Error {}
export class NoWorkspaceError extends Error {
  constructor() {
    super("Select a workspace before using its registry.");
  }
}
export class RegistryAccessError extends Error {
  constructor(fault: "for another workspace" | "with an invalid lifetime") {
    super(`Registry access was issued ${fault}.`);
  }
}
