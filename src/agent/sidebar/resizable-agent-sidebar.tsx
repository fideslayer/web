import { MobileAgentLayout } from "../../components/UserFacingAgent/mobile-launcher/MobileAgentLauncher";
import { lazy, Suspense, useSyncExternalStore, type ReactNode } from "react";
import { AgentSidebarLayout } from "./agent-sidebar-layout";
import { useAppSelector } from "../../app/hooks";
import { screenshotMode } from "../../env";
import { selectAgentRuntimeAvailable } from "../../features/agent/agent-selectors";
import { userFacingAgentEnabled } from "../agentRuntime";
const LazyUserFacingAgent = lazy(async () => {
  const module = await import("../../components/UserFacingAgent");
  return { default: module.UserFacingAgent };
});

const MAX_WIDTH = "75%";
const MAX_WIDTH_PERCENTAGE = 75;

type ResizableAgentSidebarProps = {
  children: ReactNode;
  hasPrimaryNavigation?: boolean;
  onOpenAssistant: () => void;
};

export function ResizableAgentSidebar({
  children,
  hasPrimaryNavigation = false,
  onOpenAssistant,
}: ResizableAgentSidebarProps) {
  const agentRuntimeAvailable = useAppSelector(selectAgentRuntimeAvailable);
  const isMobile = useIsMobileViewport();

  // Every agent surface hides until the runtime probe passes.
  if (!userFacingAgentEnabled || (!agentRuntimeAvailable && !screenshotMode))
    return <>{children}</>;

  const handleLayoutChange = (layout: Record<string, number>) => {
    if ((layout["agent-sidebar"] ?? 0) >= MAX_WIDTH_PERCENTAGE) {
      onOpenAssistant();
    }
  };

  if (isMobile) {
    return (
      <MobileAgentLayout onOpen={onOpenAssistant}>{children}</MobileAgentLayout>
    );
  }

  return (
    <AgentSidebarLayout
      agent={
        <Suspense fallback={null}>
          <LazyUserFacingAgent />
        </Suspense>
      }
      defaultSize={320}
      hasPrimaryNavigation={hasPrimaryNavigation}
      isMobile={isMobile}
      maxSize={MAX_WIDTH}
      onLayoutChange={handleLayoutChange}
    >
      {children}
    </AgentSidebarLayout>
  );
}

function useIsMobileViewport() {
  return useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia(
        "(max-width: 47.5rem), (max-height: 30rem)",
      );
      media.addEventListener("change", notify);
      return () => media.removeEventListener("change", notify);
    },
    () =>
      window.matchMedia("(max-width: 47.5rem), (max-height: 30rem)").matches,
    () => false,
  );
}
