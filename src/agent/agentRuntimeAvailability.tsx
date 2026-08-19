import { createContext, useContext, type ReactNode } from "react";

export type AgentRuntimeState = {
  available: boolean;
  tokenError: boolean;
  onReconnect: () => void;
};

const AgentRuntimeAvailabilityContext = createContext<AgentRuntimeState>({
  available: false,
  tokenError: false,
  onReconnect: () => {},
});

export function AgentRuntimeAvailability({
  available,
  children,
  onReconnect,
  tokenError,
}: AgentRuntimeState & { children: ReactNode }) {
  return (
    <AgentRuntimeAvailabilityContext.Provider
      value={{ available, onReconnect, tokenError }}
    >
      {children}
    </AgentRuntimeAvailabilityContext.Provider>
  );
}

export function useAgentRuntimeAvailable() {
  return useContext(AgentRuntimeAvailabilityContext).available;
}

export function useAgentRuntimeState() {
  return useContext(AgentRuntimeAvailabilityContext);
}
