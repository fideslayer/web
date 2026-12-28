/* eslint-disable i18next/no-literal-string */

import { Button } from "@mantine/core";
import { MessageCircle } from "lucide-react";
import type { ReactNode } from "react";

type MobileAgentLauncherProps = {
  onOpen: () => void;
};

export function MobileAgentLauncher({ onOpen }: MobileAgentLauncherProps) {
  return (
    <Button
      className="mobile-agent-launcher"
      fullWidth
      leftSection={<MessageCircle aria-hidden="true" size={18} />}
      onClick={onOpen}
      type="button"
      variant="light"
    >
      Open FidesLayer agent
    </Button>
  );
}

export function MobileAgentLayout({
  children,
  onOpen,
}: MobileAgentLauncherProps & { children: ReactNode }) {
  return (
    <>
      <aside className="agent-sidebar">
        <MobileAgentLauncher onOpen={onOpen} />
      </aside>
      {children}
    </>
  );
}
