export type AgentConnectionStatus =
  | "disconnected"
  | "connecting"
  | "connected"
  | "consent-required"
  | "session-expired"
  | "network-error"
  | "unavailable";

export type AgentTokenFailure =
  | "access_denied"
  | "consent_required"
  | "interaction_required"
  | "invalid_grant"
  | "login_required"
  | "network_error"
  | "timeout"
  | "unauthorized_client"
  | "unknown";

export type AgentState = {
  available: boolean;
  reconnectRequestId: number;
  status: AgentConnectionStatus;
};
