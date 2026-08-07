import { createContext, useContext, type ReactNode } from "react";

const AgentRuntimeAvailabilityContext = createContext(false);

export function AgentRuntimeAvailability({
  available,
  children,
}: {
  available: boolean;
  children: ReactNode;
}) {
  return (
    <AgentRuntimeAvailabilityContext.Provider value={available}>
      {children}
    </AgentRuntimeAvailabilityContext.Provider>
  );
}

export function useAgentRuntimeAvailable() {
  return useContext(AgentRuntimeAvailabilityContext);
}
